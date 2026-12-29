// Tarjeta (un ejercicio) y Practica (una sesión). feed.js y tarjetas.js reutilizan Tarjeta.
import { AP, DE } from './idioma.js';
import { html, useState, useEffect, useRef, Ico, Voz, Barra, useDatos, Sonido, Foto, avisar, Trad, ve as siempre } from './ui.js';
import { S, A, adulto } from './almacen.js';
import { D, ficha, baraja, aprox, NIV, frasesCon } from './datos.js';
import { vacia, repasar, motivo, plazo } from './srs.js';
import { ed, igual, difer, hueco, valeES, plano, faltan } from './texto.js';
import { TIEMPOS, VERBOS, PERSONAS, FORMAS, frase, valeTiempo } from './tiempos.js';
import { decir, suena, callar, puedeOir, puedeEscuchar, enPausa, tono } from './voz.js';
import { clasifica, TIPOS } from './errores.js';
import { explica } from './reglas.js';
import { traduce } from './traduce.js';
import { compara } from './oido.js';
import { BotonReporte } from './reporte.js';
import { Frase, Una, PorPartes } from './frase.js';
import { MiVoz } from './graba.js';
import { Micro } from './micro.js';
import { nuevosHitos, Logrados } from './avance.js';
import { Hallazgo } from './sorpresa.js';
const azar = a => a[Math.random() * a.length | 0], palabras = s => s.split(/\s+/), un = s => s.split(',')[0];
const desordena = w => { let b = baraja(w), n = 0; while (b.join() === w.join() && n++ < 5) b = baraja(w); return b; };
const PIDE = { elige: `¿Cómo se dice en ${AP.nombre}?`, eligeES: '¿Qué significa?', verdad: '¿Es verdad?', oye: '¿Qué has oído?', traduce: `Escríbelo en ${DE.nombre}`, escribe: `Escríbelo en ${AP.nombre}`, dicta: 'Escribe lo que oyes', dictaES: 'Escucha y escribe qué significa', letras: 'Forma la palabra', foto: `¿Qué ves? Escríbelo en ${AP.nombre}`, di: `Dilo en ${AP.nombre}`, habla: 'Léelo en voz alta', hueco: '¿Qué falta?', ordena: 'Ordena la frase', caza: 'Tiene un error. Escríbela bien', cambia: '', entera: 'Escribe la forma completa', corrige: 'Arregla esta frase', tres: 'Escribe pasado y participio', conoce: '¿Cuál es el pasado?', pasado: '¿Cuál es el pasado?', participio: '¿Cuál es el participio?', par: '¿Cuál has oído?', responde: `Respóndele en ${AP.nombre}` };
// Un irregular nuevo va por peldaños: verlo y elegir el pasado, elegir el participio, formarlo con letras y, al final, escribir las dos formas.
const ESC = ['conoce', 'participio', 'letras', 'tres'], esPel = e => e.k === 'i' && /^(conoce|pasado|participio|letras)$/.test(e.modo);
export const peldano = (e, ok) => { if (e.k !== 'i' || e.o.sinref || (!esPel(e) && e.modo !== 'tres')) return null; const n = Math.max(0, ESC.indexOf(e.modo)); return ok ? ESC[n + 1] || null : ['pasado', 'participio', 'letras', 'letras'][n]; };
// Opciones falsas: las que sale decir (goed, el participio en lugar del pasado). Fuera las que también son correctas en algún uso.
const TB_ED = /^(hang|shine|kneel|quit|bet|broadcast|awake|wake|weave|thrust|wring|swell|show|creep|spit|burst|ring|lie|cost|fly|learn)$/, TB_FORMA = /^(show|swell|spring|stink|sink|spit)$/;
function opsIrr(v, par) {
  const bien = par ? v.par : v.pas, otras = [TB_FORMA.test(v.b) ? '' : par ? v.pas : v.par, TB_ED.test(v.b) ? '' : ed(v.b), TB_FORMA.test(v.b) ? '' : v.b, ...baraja(D.irrL.filter(b => b !== v.b)).slice(0, 9).map(b => par ? D.irr[b].par : D.irr[b].pas)], L = [bien];
  for (const x of otras) if (x && L.length < 4 && !L.some(y => y.split('/').some(z => x.split('/').includes(z)))) L.push(x);
  return baraja(L).map(x => [x, x.replace('/', ' / ')]);
}
const CON_AUDIO = /^(oye|dicta|dictaES|par)$/, OPC = /^(conoce|pasado|participio|elige|eligeES|verdad|oye|par)$/, INV = { traduce: 'escribe', eligeES: 'escribe', dictaES: 'dicta', oye: 'dicta' };
export const inversa = m => INV[m] || 'traduce';

function modo(c, n, o) {
  const son = puedeEscuchar(), voz = puedeOir() && o.voz !== false, rota = L => L.filter(m => (son || !CON_AUDIO.test(m)) && (voz || (m !== 'di' && m !== 'habla'))), en = L => L[Math.max(0, n - (o.prod ? 0 : 1)) % L.length];
  if (c.k === 'v') {
    const dir = o.dir || S.pref.dir, L = rota(['traduce', 'escribe', 'dicta', 'letras', 'traduce', c.p.concreto && c.p.foto && S.pref.foto ? 'foto' : 'escribe', 'dictaES', 'di']).filter(m => dir === 'mix' || (dir === 'en-es') === /traduce|dictaES/.test(m));
    return !n && !o.prod && S.pref.elegir ? (dir === 'es-en' ? 'elige' : 'eligeES') : en(L);
  }
  if (c.k === 't') return !n && !o.prod ? 'elige' : en(c.f === 'afi' ? ['escribe', 'ordena'] : ['cambia', 'escribe', 'ordena']);
  if (c.k === 'i') return !n || (S.rev[c.id]?.last_grade === 1 && !o.prod) ? 'conoce' : 'tres'; if (c.k === 'p') return son ? 'par' : 'habla'; if (c.k === 'w') return 'corrige'; if (c.k === 'd') return 'responde'; if (c.k === 'l') return voz ? 'habla' : son ? 'dicta' : 'ordena'; if (c.k === 'x') return n % 2 || (o.prod && !o.elige) ? 'hueco' : 'elige'; if (c.k === 'r') return c.q.mal ? 'corrige' : 'hueco';
  if (c.k === 'j') return !n && !o.prod ? 'eligeES' : en(rota([c.j.tipo === 'corto' ? 'entera' : 'hueco', 'habla', c.j.tipo === 'corto' ? 'entera' : 'elige']));
  return en(['hueco', ...rota([c.u.trap ? 'caza' : 'escribe', 'dicta', 'ordena', 'escribe', 'habla'])]);
}
// Lo que no se puede hacer ahora: hablar u oír. Con esa parte en pausa, la misma tarjeta sale de otra forma, en silencio.
const tipoVoz = m => /^(habla|di)$/.test(m) ? 'habla' : CON_AUDIO.test(m) ? 'oye' : '', SILENCIO = { v: { habla: 'traduce', di: 'escribe', dicta: 'escribe', dictaES: 'traduce', oye: 'eligeES' }, f: 'ordena', l: 'ordena', d: 'responde', j: 'eligeES', i: 'tres' };
const callado = (c, m) => { const q = tipoVoz(m), x = SILENCIO[c.k]; return q && enPausa(q) && x ? typeof x === 'string' ? x : x[m] : m; };
export function ejercicio(id, o = {}) {
  const c = ficha(id), r = S.rev[id]; if (!c) return null; const m = callado(c, o.modo || modo(c, r?.reps || 0, o)), e = { ...c, modo: m, mc: OPC.test(m), audio: CON_AUDIO.test(m), resp: /^(traduce|dictaES)$/.test(m) ? 'es' : 'en', pide: PIDE[m], motivo: motivo(r), r: r || vacia(id), o };
  if (c.k === 'v') {
    const { p } = c, sig = q => q.ke.split(/, */), mio = sig(p); e.en = p.w; e.es = p.es;
    if (m === 'hueco') { const f = azar(frasesCon(p.w)); if (f) { e.frase = f; e.h = f.h; e.sol = f.h[2]; e.en = f.en; e.es = f.es; } else { e.modo = 'escribe'; e.pide = PIDE.escribe; } }
    if (/^(elige|eligeES|oye|verdad)$/.test(m)) {
      const vec = baraja((D.temas.find(t => t.id === p.tema)?.w || D.temas.at(-1).w).map(w => D.pal.get(w)).filter(q => q.w !== p.w && q.es && (!q.em || q.em !== p.em) && !sig(q).some(x => mio.includes(x)))).filter((q, i, L) => L.findIndex(x => un(x.es) === un(q.es)) === i && un(q.es) !== un(p.es)), a = q => m === 'elige' ? [q.w, q.w] : [q.w, un(q.es)];
      if (m === 'verdad') { e.si = Math.random() < .5; e.prop = un((e.si ? p : vec[0]).es); e.ops = [['si', 'Sí'], ['no', 'No']]; e.bien = e.si ? 'si' : 'no'; } else { e.ops = baraja([p, ...vec.slice(0, 3)]).map(a); e.bien = p.w; }
    }
  } else if (c.k === 't') {
    const v = VERBOS.find(x => x.b === o.v) || azar(VERBOS), per = azar(PERSONAS), f = frase(c.T, c.f, per, v); Object.assign(e, { v, per }, f); e.bien = f.en;
    if (m === 'cambia') { e.de = frase(c.T, 'afi', per, v).en; e.pide = c.f === 'neg' ? 'Pásala a negativa' : 'Conviértela en pregunta'; }
    if (m === 'elige') { e.pide = 'Elige la traducción correcta'; e.tabla = [[f.en, f.es, true]]; e.ops = baraja([f.en, ...baraja(TIEMPOS.filter(t => t.id !== c.T.id)).sort((a, b) => (b.g === c.T.g) - (a.g === c.T.g)).slice(0, 3).map(t => { const x = frase(t, c.f, per, v, false), pon = (s, m) => s.slice(0, -1) + ' ' + m + s.slice(-1); e.tabla.push([pon(x.en, c.T.t[0]), x.es, false]); return pon(x.en, c.T.t[0]); })]).map(x => [x, x]); }
  } else if (c.k === 'i') { e.en = [c.v.b, c.v.pas, c.v.par].join(', ').replace(/\//g, ' or '); e.es = c.v.es; if (e.mc) { const p = m === 'participio'; e.ops = opsIrr(c.v, p); e.bien = p ? c.v.par : c.v.pas; } if (m === 'letras') { e.sol = c.v.pas.split('/')[0]; e.pide = 'Forma el pasado'; } }
  else if (c.k === 'p') { const a = Math.random() < .5; e.en = a ? c.q.a : c.q.b; e.es = a ? c.q.ea : c.q.eb; e.ops = [[c.q.a, c.q.a], [c.q.b, c.q.b]]; e.bien = e.en; }
  else if (c.k === 'w') { e.en = c.w.fb; e.es = c.w.es || ''; e.mal = c.w.fm; }
  else if (c.k === 'd') { e.en = c.d.m[0]; e.es = c.d.es; if (m === 'responde') { e.otro = c.c.el[c.n][0]; e.otroEs = c.c.el[c.n][1]; } }
  else if (c.k === 'l') { e.en = c.t; e.es = c.s; }
  else if (c.k === 'x') { const { q } = c, b = q.ops[0], i = q.f.indexOf('___'); e.en = b.en; e.es = b.es; e.pide = 'Elige el tiempo correcto'; e.T = TIEMPOS.find(t => t.id === q.T); e.tabla = q.ops.map(o => [o.en, o.es, o === b]); if (m === 'elige') { e.ops = baraja(q.ops).map(o => [o.w, o.w]); e.bien = b.w; } else { e.sol = b.w; e.f = q.f; e.pide = '¿Qué falta?'; e.fichas = baraja(q.ops.map(o => o.w)); } }
  else if (c.k === 'r') { const { q } = c; e.en = q.en; e.es = q.es; e.h = q.h; e.sol = q.sol; e.mal = q.mal; }
  else if (c.k === 'j') {
    const { j } = c, vec = baraja(D.calle.filter(x => x.w !== j.w && x.es !== j.es && (x.tipo === j.tipo))).filter((x, i, L) => L.findIndex(y => y.es === x.es) === i).slice(0, 3); e.en = m === 'habla' ? j.ex : m === 'entera' ? j.full : j.w; e.es = m === 'habla' ? j.exes : j.es;
    if (m === 'hueco') { const h = new RegExp("(^|[^A-Za-z'])(" + j.w.replace(/[^\w ]/g, '.') + ')', 'i').exec(j.ex); if (h) { e.h = h; e.en = j.ex; e.es = j.exes; e.sol = h[2]; } else { e.modo = 'habla'; e.en = j.ex; e.es = j.exes; e.pide = PIDE.habla; } }
    if (e.mc) { e.ops = baraja([j, ...vec]).map(x => [x.w, m === 'elige' ? x.w : x.es]); e.bien = j.w; }
  } else { e.en = c.u.en; e.es = c.u.es; if (m === 'hueco') { e.h = hueco(c.u).exec(c.u.en); e.sol = c.u.answer; } if (m === 'caza') e.mal = c.u.trap.split('|')[0]; }
  if (m === 'letras') e.trozos = desordena([...(e.sol || e.en)]); if (m === 'ordena') e.trozos = desordena(palabras(e.en)); if (o.pide) e.pide = o.pide; return e;
}
const mejor = compara;
function corrige(e, t) {
  if (e.mc) return { ok: t === e.bien, mc: e.modo !== 'par' };
  if (e.modo === 'di' || e.modo === 'habla') { const d = mejor(e.en, t); return { ok: d.nota >= .75, voz: d.nota, partes: d.partes, W: d.W, t: d.t }; }
  if (e.resp === 'es') return valeES(t, e.es, S.pref.vale?.[e.id]);
  if (e.modo === 'tres') { const [a, b] = t.split(', '), v = (x, y) => y.split('/').some(z => igual(z, x)); return { ok: v(a, e.v.pas) && v(b, e.v.par), partes: [[a, v(a, e.v.pas) ? 'ok' : 'del'], [b || '…', v(b || '', e.v.par) ? 'ok' : 'del']] }; }
  if (e.k === 'i' && e.modo === 'letras') return { ok: e.v.pas.split('/').some(z => igual(z, t)), partes: 0 };
  if (e.otro) { const f = faltan(e.d.k, t); return { ok: !f.length, extra: f.length ? 'Falta: ' + f.join(', ') + '.' : igual(t, e.en) ? '' : 'Se entiende. Compara con la frase modelo.' }; }
  if (e.k === 'x') return { ok: igual(t.replace(/…/g, ' '), e.sol.replace(/…/g, ' ')), partes: [[t, 'del'], [e.sol, 'ins']] };
  if (e.modo === 'hueco') return { ok: igual(t, e.sol), partes: [[t, 'del'], [e.sol, 'ins']] };
  const partes = difer(e.en, t).partes;
  if (e.k === 't') return { ok: valeTiempo(t, e.en, e.T), partes };
  if (e.k === 'v') { const q = D.pal.get(t.trim().toLowerCase()); return igual(t, e.en) ? { ok: true } : e.modo === 'escribe' && q?.es && plano(un(q.es)) === plano(un(e.es)) ? { ok: true, extra: 'También vale. La tarjeta pedía «' + e.en + '».' } : { ok: false, partes: e.modo === 'letras' ? 0 : partes }; }
  if (e.k === 'f') return { ok: [e.en, ...(e.modo === 'dicta' || e.modo === 'ordena' ? [] : [e.u.formal, e.u.colo, ...(e.u.par || '').split('|')])].filter(Boolean).some(a => igual(a, t)), partes, libre: e.modo === 'escribe' };
  if (e.modo === 'entera') return { ok: e.en.split(', ').some(a => igual(a, t)), partes }; return { ok: igual(t, e.en), partes };
}
// Guarda repaso e intento. Devuelve el id del intento por si luego se corrige la nota.
export function anota(e, res, n) {
  if (!e.o.sinRepaso && !esPel(e)) A.saveReview({ ...repasar(e.r, n), personal_note: S.rev[e.id]?.personal_note || '', saved_deep: !!S.rev[e.id]?.saved_deep }); const ok = res.ok === null ? n > 1 : !!res.ok;
  return A.logAttempt({ card_id: e.id, mode: e.modo, correct: ok, self_score: n, user_input: res.t || '', response_ms: res.ms, expected: ok ? '' : e.resp === 'es' ? e.es : e.sol || e.en, error_type: ok ? '' : clasifica(e, res.t) });
}
export const Partes = ({ p }) => html`<p class="partes" lang="en">${p.map(([w, k], i) => html`<span key=${i}>${k === 'ok' ? w : k === 'del' ? html`<del>${w}</del>` : html`<ins>${w}</ins>`} </span>`)}</p>`;
export const fonema = w => { const x = palabras(w).map(z => D.pal.get(z.replace(/[^\w'-]/g, '').toLowerCase())?.ipa || D.pal.get(z.replace(/[^\w'-]/g, ''))?.ipa); return x.length && x.length < 4 && x.every(Boolean) ? x.join(' ') : ''; };
export const Fonema = ({ w }) => { const i = D.pal.get(w)?.ipa || fonema(w); return i ? html`<p class="fon"><b>${aprox(i)}</b> <span>/${i}/</span></p>` : null; };

// Las tres formas, cada una con su traducción debajo.
const Tres = ({ v, sin }) => html`<div class="trio">${[[v.b, v.es, 'Base'], [v.pas, v.esPas, 'Pasado'], [v.par, v.esPar, 'Participio']].map(([en, es, n]) => html`<div key=${n}><small>${n}</small><h2 class="en" lang="en">${en.replace('/', ' / ')}</h2>${!sin && html`<p>${es}</p>`}</div>`)}</div>`;
function Trozos({ e, listo }) {
  const [pu, setPu] = useState([]), l = e.modo === 'letras', T = e.trozos;
  return html`<div class="frase-orden" lang="en">${pu.length ? pu.map((i, n) => html`<button key=${i} onClick=${() => setPu(pu.filter((_, k) => k !== n))}>${T[i] === ' ' ? '␣' : T[i]}</button>`) : html`<span class="gris" lang="es">Toca ${l ? 'las letras' : 'las palabras'} en orden</span>`}</div>
    <div class="fichas" lang="en">${T.map((w, i) => html`<button key=${i} disabled=${pu.includes(i)} onClick=${() => { const q = [...pu, i]; setPu(q); if (q.length === T.length) listo(q.map(j => T[j]).join(l ? '' : ' ')); }}>${w === ' ' ? '␣' : w}</button>`)}</div>`;
}
function Escribe({ e, listo }) {
  const [t, setT] = useState(e.modo === 'corrige' || e.modo === 'caza' ? e.mal : ''), [u, setU] = useState(''), [pista, setP] = useState(false), r = useRef(), tres = e.modo === 'tres', es = e.resp === 'es';
  const env = ev => { ev.preventDefault(); if (!t.trim() || (tres && !u.trim())) return r.current.focus(); listo(tres ? t + ', ' + u : t, pista); };
  const at = { type: 'text', lang: es ? 'es' : 'en', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false }, op = e.modo === 'hueco' && e.u?.opts ? e.u.opts.split('|') : e.fichas || 0, x = es ? un(e.es) : e.sol || e.en;
  const ayuda = tres ? e.v.pas[0] + '… / ' + e.v.par[0] + '…' : e.k === 't' ? e.T.f[Object.keys(FORMAS).indexOf(e.f)] : e.k === 'w' ? e.w.p : e.k === 'd' && e.otro ? html`Usa: <b lang="en">${e.d.pista}</b>${D.pistas[e.d.pista] && html`<${Trad}><p>${D.pistas[e.d.pista]}</p><//>`}` : e.k === 'r' && e.mal ? e.R.p : e.k === 'f' && e.modo !== 'hueco' ? (e.modo === 'dicta' ? e.es : 'Usa: ' + e.u.chunk) : x[0] + ' ' + '· '.repeat(Math.max(0, x.length - 1));
  return html`<form onSubmit=${env}>
    <label for=${'resp' + e.id}>${tres ? html`Pasado ${siempre() && html`<span class="guia">${e.v.esPas}</span>`}` : es ? 'En español' : 'En inglés'}</label><input id=${'resp' + e.id} class="resp" ref=${r} ...${at} value=${t} onInput=${x => setT(x.target.value)}/>
    ${tres && html`<label for=${'resp2' + e.id}>Participio ${siempre() && html`<span class="guia">${e.v.esPar}</span>`}</label><input id=${'resp2' + e.id} class="resp2" ...${at} value=${u} onInput=${x => setU(x.target.value)}/>`}
    ${e.o.pista !== false && html`<details class="nota pistas" onToggle=${x => x.target.open && setP(true)}><summary>${op ? 'Ver opciones' : 'Ver pista'}</summary>${op ? html`<div class="fichas" lang="en">${op.map(o => html`<button type="button" key=${o} onClick=${() => listo(o, true)}>${o}</button>`)}</div>` : html`<div class="pista">${ayuda}</div>`}</details>`}
    <button class="negro">Comprobar</button>
    <button type="button" class="plano" onClick=${() => listo('', true)}>No la sé</button></form>`;
}
export const Habla = ({ listo, txt, solo, dice, medida, toca }) => html`<${Micro} dice=${dice} medida=${medida} toca=${toca} listo=${listo} txt=${txt} solo=${solo}/>${!solo && html`<button class="plano" onClick=${() => listo(null)}>Ya la he dicho</button>`}`;
export const Regla = ({ r }) => html`<div class="nota regla"><b>${r.t}</b><p>${r.p}</p><p lang="en"><b>${r.ej}</b></p><p>${r.ejes}</p></div>`;
// Las opciones que había, en los dos idiomas: lo que creías decir y lo que se dice.
const Tabla = ({ L }) => html`<div class="nota tabla"><b>Qué significa cada opción</b>${L.map(([en, es, ok]) => html`<p key=${en} class=${ok ? 'si' : ''}><b lang="en">${en}</b><span>${es}</span></p>`)}</div>`;
function Diseccion({ e }) {
  if (e.k === 'v') return e.p.auto && html`<p class="gris">Traducción automática: contrástala si algo no encaja.</p>`;
  if (e.k === 't') return html`<div class="nota"><b>${e.T.n} (${e.T.i})</b><p>${e.T.f[Object.keys(FORMAS).indexOf(e.f)]}</p><p>${e.T.uso}</p></div><div class="nota"><b>Ojo</b><p>${e.T.ojo}</p></div>`;
  if (e.k === 'p') return html`<div class="dos">${[[e.q.a, e.q.ea], [e.q.b, e.q.eb]].map(([w, s]) => html`<div class="nota" key=${w}><${Voz} t=${w} txt=${w}/><p>${s}</p></div>`)}</div><p>${e.q.n}</p>`;
  if (e.k === 'w') return html`<div class="nota"><b>${TIPOS[e.w.t]?.[0]}</b><p>${e.w.p}</p></div>`;
  if (e.k === 'j') return html`<div class="nota"><b lang="en">${e.j.w}${e.j.tipo === 'corto' ? ' = ' + e.j.full : ''}</b><p>${e.j.es}. Se usa en: ${e.j.reg}.</p><p lang="en"><b>${e.j.ex}</b></p><p>${e.j.exes}</p></div>${e.j.tipo === 'corto' && html`<p class="gris">Para hablar y chatear. En un correo formal, escribe la forma completa.</p>`}`;
  if (e.k === 'x') return html`<div class="nota"><b>${e.T.n}</b><p>${e.q.por}</p></div>`;
  if (e.k === 'l') return html`<p class="gris">De «<span lang="en">${e.L.t}</span>».</p>`;
  if (e.k === 'r') return html`<${Regla} r=${e.R}/>`;
  if (e.k !== 'f') return null;
  const { u } = e, [mal, por] = u.trap.split('|'), [en, son] = u.link.split('|');
  return html`${mal && html`<div class="nota"><b>Trampa desde el español</b><p class="mal" lang="en">${mal}</p><p>${por}</p></div>`}${u.nota && html`<div class="nota"><b>Uso (${u.reg})</b><p>${u.nota}</p></div>`}
    ${son && html`<div class="nota"><b>Cómo suena</b><p class="enlace" lang="en">${en}</p><p>${son}</p></div>`}${(u.formal || u.colo) && html`<div class="nota"><b>Más formal</b><p lang="en">${u.formal}</p><b>Más coloquial</b><p lang="en">${u.colo}</p></div>`}`;
}
// Botones al lado de la tarjeta: guardar para luego y «ya la sé».
export function Lado({ id, oye, sabida }) {
  const r = S.rev[id] || {}; return html`<div class="lado">${oye && html`<button aria-label="Escuchar" onClick=${() => decir(oye)}><i><${Ico} n="voz"/></i>Oír</button>`}
    <button aria-pressed=${!!r.saved_deep} onClick=${() => { A.marca(id, { saved_deep: !r.saved_deep }); avisar(r.saved_deep ? 'Quitada de Guardadas' : 'Guardada. La tienes en Mis listas'); }}><i><${Ico} n="marca"/></i>Guardar</button>
    <button aria-pressed=${!!r.known} onClick=${() => { const v = !r.known; A.marca(id, { known: v }); if (v) { avisar('No volverá a salir', ['Deshacer', () => A.marca(id, { known: false })]); sabida?.(); } }}><i><${Ico} n="sabe"/></i>Ya la sé</button></div>`;
}
export const pausar = (q, min) => A.savePref({ pausa: { ...S.pref.pausa, [q]: min ? Date.now() + min * 6e4 : 0 } });
export const Pausas = () => ['habla', 'oye'].filter(enPausa).map(q => html`<div class="nota" key=${q}><p>Sin ejercicios de ${q === 'habla' ? 'hablar' : 'oír'} hasta las ${new Date(S.pref.pausa[q]).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}.</p><button class="plano izq" onClick=${() => pausar(q, 0)}>Volver a ponerlos</button></div>`);
export function Tarjeta({ item, activa = true, feed, evaluada, sabida, siguiente, refuerza, salta }) {
  const [e, setE] = useState(() => typeof item === 'string' ? ejercicio(item) : ejercicio(item.id, item.o)), [ve, setVe] = useState(!!S.pref.verTrad), vista = useRef(!!S.pref.verTrad), [tocaba, setTocaba] = useState(false), [res, setRes] = useState(null), t0 = useRef(0), fin = useRef(), at = useRef(), [seg, setSeg] = useState(0), lim = e?.o.reloj, [visto, setVisto] = useState(false), nuevo = e?.modo === 'conoce' && !visto && !res, empieza = () => { callar(); t0.current = Date.now(); setVisto(true); };
  const nuevaE = () => { const id = item.id || item; return ejercicio(id, typeof item === 'string' ? {} : item.o); };
  useEffect(() => { if (activa && !t0.current) t0.current = Date.now(); if (activa && !res && e && tipoVoz(e.modo) && callado(e, e.modo) !== e.modo) return setE(nuevaE()); if (activa && !res && (e.audio || e.o.lee || nuevo)) suena(e.en).then(v => v === false && S.pref.sonido && e.audio && decir(e.en)); if (!activa) return; return callar; }, [activa]);
  // Un texto antiguo sin traducción: se pide ahora y se guarda.
  useEffect(() => { if (!activa || e?.k !== 'w' || e.w.es) return; const [a, n] = e.id.slice(2).split('.'); traduce([e.w.fb]).then(([x]) => { const q = S.textos.find(t => t.text_id === a); if (!x || !q) return; const E = JSON.parse(q.errors_json); E[n].es = e.es = x; A.saveTexto({ ...q, errors_json: JSON.stringify(E) }); setSeg(s => s + .001); }); }, [activa]);
  useEffect(() => { if (!lim || res || nuevo || !activa) return; const z = setInterval(() => setSeg(s => s + .1), 100); return () => clearInterval(z); }, [activa, !!res, nuevo]);
  useEffect(() => { if (lim && seg >= lim && !res) listo('', true); }, [seg]);
  const listo = (t, pista) => {
    if (res) return; if (e.otro && t && !vista.current && !corrige(e, t).ok) { vista.current = true; setTocaba(true); return setVe(true); } // no se falla por una consigna que no se había leído
    let c = t === null ? { ok: null } : t === '' ? { ok: false, nada: true } : corrige(e, t); c = { t: typeof t === 'string' ? t : '', ...c, pista, ms: Math.min(12e4, Date.now() - (t0.current || Date.now())) };
    if (c.ok !== null) tono(c.ok ? 1 : 0); if (e.modo !== 'par' && e.modo !== 'habla') setTimeout(() => suena(e.en), 0);
    if (feed && c.ok !== null) at.current = evaluada(e, c, c.ok ? c.pista ? 2 : 3 : 1); setRes(c); setTimeout(() => fin.current?.focus({ preventScroll: !!feed }), 50);
  };
  // Saltar no cuenta como fallo ni toca el repaso: la tarjeta vuelve otro día.
  const q = !res && tipoVoz(e?.modo || ''), saltar = () => { callar(); salta(e); avisar('Saltada. No cuenta como fallo.', [q === 'habla' ? 'Sin hablar 1 hora' : 'Sin escuchar 1 hora', () => { pausar(q, 60); avisar(`Una hora sin ejercicios de ${q === 'habla' ? 'hablar' : 'oír'}.`, ['Deshacer', () => pausar(q, 0)]); }]); };
  const sug = !res ? 0 : res.ok === false ? 1 : res.ok === null ? 0 : res.pista ? 2 : 3, nota = n => { callar(); if (feed) { evaluada(e, res, n); siguiente(); } else evaluada(e, res, n); };
  const vale = () => { if (e.k === 'v' && e.resp === 'es') A.savePref({ vale: { ...S.pref.vale, [e.id]: [...(S.pref.vale?.[e.id] || []), res.t] } }); if (feed) { A.saveReview(repasar(e.r, 3)); A.fixAttempt(at.current, { correct: true, self_score: 3, error_type: '' }); } setRes({ ...res, ok: true, partes: 0 }); };
  useEffect(() => { // teclado: 1-4 elige o puntúa, Intro sigue
    if (!activa) return; const f = ev => { if (ev.repeat || ev.metaKey || ev.ctrlKey || /INPUT|TEXTAREA|SUMMARY/.test(ev.target.tagName) || document.querySelector('dialog[open]')) return; const n = +ev.key;
      if (nuevo) { if (ev.key === 'Enter' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); empieza(); } return; }
      if (!res && e.ops && n >= 1 && n <= e.ops.length) listo(e.ops[n - 1][0]); else if (res && !feed && n >= 1 && n <= 4 && !(n === 4 && res.mc)) nota(n); else if (res && ev.key === 'Enter' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); feed ? res.ok !== null && siguiente() : sug && nota(sug); } };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  });
  if (!e) return html`<p class="carga">Esta tarjeta ya no existe.</p>`;
  const v = e.k === 'v', muestra = e.o.foto === undefined ? e.resp === 'en' && e.modo !== 'eligeES' : e.o.foto, dib = v ? (res || e.modo === 'foto' || (muestra && !(e.audio)) ? html`<${Foto} p=${e.p}/>` : null) : e.k === 't' && !e.de && !adulto() ? html`<div class="img" aria-hidden="true">${e.v.em}</div>` : null;
  const veEN = res || /^(traduce|eligeES|habla|verdad)$/.test(e.modo) || (e.k === 'i' && e.v.b), T = t => t && html`<${Trad} abierta=${ve} cambia=${x => { setVe(x); if (x) vista.current = true; }}><p>${t}</p><//>`, ing = e.k === 'j' && e.modo === 'eligeES' ? e.j.w : e.k === 'i' && e.modo !== 'habla' && !res ? e.v.b : e.en, H = t => html`<h2 class="en" lang="en">${t}</h2>`;
  const cuerpo = nuevo ? html`<${Tres} v=${e.v} sin/>${T(`${e.v.es}: ${e.v.esPas}; ${e.v.esPar}`)}` : res && e.k === 'i' ? html`<${Tres} v=${e.v}/>` : res ? html`${e.modo !== 'tres' && /\s/.test(e.en) ? html`<${Frase} t=${e.en} clase="en titulo"/>` : H(e.modo === 'tres' ? e.en.replace(/ or /g, '/') : e.en)}${v && !e.frase && html`<${Fonema} w=${e.en}/>`}<p>${e.es}</p>`
    : e.otro ? html`${H(e.otro)}${T(html`${e.otroEs}<br/><b>Qué contestar:</b> ${e.es}`)}` : e.k === 'x' ? html`${H(e.q.f.split('___').map((s, i) => html`${i ? html`<span class="hueco"></span>` : ''}${s}`))}${T(e.es)}` : e.h ? html`${H(html`${e.en.slice(0, e.h.index + e.h[1].length)}<span class="hueco"></span>${e.en.slice(e.h.index + e.h[1].length + e.h[2].length)}`)}${T(e.es)}`
      : e.mal ? html`${H(e.mal)}${T(e.k === 'v' ? '' : e.es)}` : e.de ? html`${H(e.de)}${T(e.es)}` : e.modo === 'foto' ? null : e.modo === 'entera' ? html`${H(e.j.w)}<p lang="en">${e.j.ex}</p>`
        : e.audio ? html`<button class="altavoz" aria-label="Escuchar otra vez" onClick=${() => decir(e.en)}><${Ico} n="voz"/></button>` : e.modo === 'verdad' ? html`${H(e.en)}<p class="prop">= ${e.prop}</p>`
          : veEN ? html`${e.modo === 'habla' && /\s/.test(ing) ? html`<${Frase} t=${ing} clase="en titulo"/>` : H(ing)}${e.o.ipa !== false && html`<${Fonema} w=${ing}/>`}${e.k === 'i' && T(e.es)}` : html`<h2>${e.es}</h2>`;
  const porque = res?.ok === false && !e.o.sinref ? explica(e, res) : null, oyeYa = res || e.audio || nuevo ? e.en : e.otro ? e.otro : veEN ? ing : '';
  return html`<div class=${'tarjeta k' + e.k}>${!!lim && !res && html`<div class="reloj"><i style=${{ width: 100 - seg / lim * 100 + '%' }}></i></div>`}
    <div class="cara"><p class="mot">${e.motivo}${e.k === 't' ? html`<b>${e.T.n}, ${FORMAS[e.f].toLowerCase()}</b>` : e.k === 'j' ? html`<b>${e.j.reg === 'todas' ? 'En todas partes' : e.j.reg}</b>` : ''}</p>${dib}${cuerpo}<${Lado} id=${e.id} oye=${oyeYa} sabida=${sabida}/></div>
    <div class=${'abajo' + (res ? ' res' : '')}>${nuevo ? html`<h3>Verbo nuevo</h3><p>${explica(e, {}).p}</p><div class="botones"><${Voz} t=${e.en} txt="Escuchar"/><button class="voz" onClick=${() => decir(e.en, .55)}>Despacio</button></div><button class="negro ancho" onClick=${empieza}>Lo tengo, probar</button>`
      : !res ? html`${e.k === 'r' && !e.r.reps && !e.o.sinref && html`<${Regla} r=${e.R}/>`}<h3>${e.pide}</h3>${tocaba && html`<p class="aviso" role="status">Aquí se espera que cuentes esto: ${e.es} Prueba otra vez.</p>`}${e.mc ? html`<div class=${'opciones' + (e.modo === 'verdad' ? ' dos' : '')}>${e.ops.map(([w, t], i) => html`<button key=${w} lang=${/eligeES|oye|verdad/.test(e.modo) ? 'es' : 'en'} onClick=${() => listo(w)}><kbd>${i + 1}</kbd>${t}</button>`)}</div>${!feed && html`<button class="plano" onClick=${() => listo('', true)}>No la sé</button>`}`
      : e.trozos ? html`<${Trozos} e=${e} listo=${listo}/><button class="plano" onClick=${() => listo('', true)}>No la sé</button>` : /^(habla|di)$/.test(e.modo) ? html`<${Habla} listo=${listo} dice=${e.en}/>` : html`<${Escribe} e=${e} listo=${listo}/>`}${q && salta && html`<button type="button" class="blanco ancho" onClick=${saltar}>Saltar: ahora no puedo ${q === 'habla' ? 'hablar' : 'escuchar'}</button>`}`
      : html`<h3 ref=${fin} tabindex="-1" class=${res.ok ? 'bien' : res.ok === false && !res.nada ? 'fallo' : ''}>${res.ok ? azarFijo(e) : res.nada ? (lim && seg >= lim ? 'Se acabó el tiempo' : 'Así se dice') : res.ok === null ? 'Escucha el modelo y compárate' : res.libre ? 'Compara tu versión' : e.mc ? 'No es esa' : 'Casi'}</h3>
        ${res.extra && html`<p>${res.extra}</p>`}${res.voz !== undefined && html`<p>Se ha entendido el ${Math.round(res.voz * 100)} %.</p>`}
        ${!res.ok && !res.nada && (res.W ? html`<${Frase} t=${e.en} W=${res.W} clase="en"/>` : res.partes ? html`<${Partes} p=${res.partes}/>` : res.t && !e.mc && html`<p class="partes"><del>${res.t}</del></p>`)}
        ${res.ok === false && e.mc && !res.nada && html`<p class="partes"><del>${e.ops.find(o => o[0] === res.t)?.[1]}</del></p>`}
        ${!res.ok && res.voz !== undefined && res.W.filter(x => !x.ok).slice(0, 2).map(x => html`<${Una} key=${x.w} w=${x.w} oyo=${x.oyo}/>`)}${(res.voz !== undefined || res.ok === null) && html`<${MiVoz} t=${e.en}/>`}${(res.voz !== undefined || res.ok === null) && html`<${PorPartes} t=${e.en}/>`}
        ${!res.ok && !res.nada && !e.mc && res.ok !== null && res.voz === undefined && e.k !== 'i' && html`<button class="plano izq" onClick=${vale}>Mi respuesta también vale</button>`}
        ${e.tabla && html`<${Tabla} L=${e.tabla}/>`}
        ${porque?.p && html`<div class="nota"><b>${porque.t || 'Por qué'}</b><p>${porque.p}</p>${porque.x && html`<p lang="en"><b>${porque.x}</b></p>`}${porque.xes && html`<p>${porque.xes}</p>`}</div>`}${porque?.ej?.length > 0 && refuerza && html`<button class="blanco ancho" onClick=${() => { callar(); refuerza(e, res, porque.ej); }}>Fijarlo ahora con ${porque.ej.length} ejercicios</button>`}
        ${feed && html`<div class="sigue">${res.ok === null ? html`<div class="dos"><button class="negro" onClick=${() => nota(1)}>Me ha costado</button><button class="negro" onClick=${() => nota(3)}>Me ha salido</button></div>` : html`<button class="negro ancho" onClick=${siguiente}>Siguiente</button>`}</div>`}
        <${Diseccion} e=${e}/>
        ${!feed && html`<details class="nota"><summary>${e.r.personal_note ? 'Tu nota' : 'Añadir nota'}</summary><textarea id="nota" aria-label="Nota personal" rows="3" onChange=${x => { e.r = { ...e.r, personal_note: x.target.value }; A.marca(e.id, { personal_note: x.target.value }); }}>${e.r.personal_note}</textarea></details>`}
        ${!e.o.sinRepaso && e.k !== 'p' && !(S.pref.fijar?.[e.id]?.r >= 0) && html`<button class="plano" onClick=${() => { A.fijar(e.id, { r: 0, t: 0 }); avisar('Añadida a Fijar palabras'); }}>Añadir a Fijar palabras</button>`}
        <${BotonReporte} que=${`Tarjeta ${e.id}, modo ${e.modo}. Correcta: ${e.en || ''}. Respuesta: ${res.t || ''}`}/>`}</div>
    ${res && !feed && esPel(e) ? html`<div class="notas"><button class="sug" onClick=${() => nota(sug)}>Seguir</button></div>` : res && !feed && html`<div class="notas"><p>¿Cómo te ha salido?</p><div>${['Otra vez', 'Difícil', 'Bien', 'Dominado'].map((n, i) => { const tope = i === 3 && res.mc; return html`<button key=${n} class=${sug === i + 1 ? 'sug' : ''} disabled=${tope} onClick=${() => nota(i + 1)}>${n}<small>${tope ? 'escríbela antes' : plazo(repasar(e.r, i + 1).interval_days)}</small></button>`; })}</div></div>`}</div>`;
}
const azarFijo = e => e.bravo ||= adulto() ? 'Correcto' : azar(['¡Eso es!', '¡Clavado!', '¡Bien!', '¡Perfecto!', '¡Así se hace!']);
const idDe = x => typeof x === 'string' ? x : x.id;
export function Practica({ lista, titulo, o, salir }) {
  useDatos(); const [cola, setCola] = useState(() => lista.filter(x => ficha(idDe(x))).map(x => typeof x === 'string' && o ? { id: x, o: typeof o === 'function' ? o(x) : o } : x)), [i, setI] = useState(0), [hechas, setH] = useState([]), [pre, setPre] = useState(null), [sal, setSal] = useState(0), fin = i >= cola.length;
  useEffect(() => { if (fin && !pre && hechas.length) setPre({ d: o?.fin?.(), H: nuevosHitos() }); }, [fin]);
  const evaluada = (e, res, n, ej) => {
    anota(e, res, n); if (res.ok) A.puntos(e.mc ? 5 : 10); setH([...hechas, { id: e.id, t: e.t, n: esPel(e) ? 3 : n }]); let q = [...cola]; const quedan = q.slice(i + 1).some(x => idDe(x) === e.id), pel = peldano(e, n > 1);
    // Acertar eligiendo no basta: vuelve enseguida, escrita y al revés.
    if (ej) q.splice(i + 1, 0, ...ej, ...(ej.some(x => x.id === e.id) || quedan ? [] : [cola[i]]));
    else if (pel) { if (!quedan) q.splice(Math.min(q.length, i + 4), 0, { id: e.id, o: { ...e.o, modo: pel } }); }
    else if (e.k === 'v' && res.mc && n > 1 && !quedan) q.splice(Math.min(q.length, i + 4), 0, { id: e.id, o: { ...e.o, modo: inversa(e.modo) } }); else if (n === 1 && !quedan) q.push(typeof cola[i] === 'string' ? e.id : cola[i]);
    setCola(q); setI(i + 1); document.querySelector('.practica').scrollTop = 0;
  };
  const sabida = () => { const id = idDe(cola[i]); setCola(cola.filter((x, k) => k <= i || idDe(x) !== id)); setI(i + 1); };
  const mal = [...new Map(hechas.filter(h => h.n < 3).map(h => [h.id, h])).values()];
  return html`<div class="practica"><header><button class="redondo" aria-label="Salir de la práctica" onClick=${salir}><${Ico} n="x"/></button><div><span>${titulo}</span><${Barra} v=${i} de=${cola.length}/></div><b>${Math.min(i + 1, cola.length)}/${cola.length}</b><${Sonido}/></header>
    ${i < cola.length ? html`<${Tarjeta} key=${i + idDe(cola[i])} item=${cola[i]} evaluada=${evaluada} sabida=${sabida} salta=${() => { setSal(sal + 1); setI(i + 1); }} refuerza=${(e, res, ej) => evaluada(e, res, 1, ej)}/>` : html`<div class="final">${!adulto() && html`<div class="img" aria-hidden="true">${mal.length ? '💪' : '🎯'}</div>`}<h2>${new Set(hechas.map(h => h.id)).size} tarjetas trabajadas</h2>${pre && html`<${Logrados} L=${pre.H}/><${Hallazgo} d=${pre.d}/>`}
      ${mal.length ? html`<p>Estas volverán antes:</p><ul>${mal.map(h => html`<li key=${h.id}>${h.t}</li>`)}</ul><button class="negro" onClick=${() => { setCola(mal.map(h => ({ id: h.id, o: { prod: true } }))); setI(0); setH([]); }}>Repetir las difíciles</button>` : hechas.length > 0 && html`<p>Todas te han salido bien. Volverán cuando toque.</p>`}${sal > 0 && html`<p>${sal === 1 ? 'Has saltado una. Volverá' : `Has saltado ${sal}. Volverán`} cuando puedas hacerla${sal > 1 ? 's' : ''}.</p>`}
      <button class=${mal.length ? 'plano' : 'negro'} onClick=${salir}>${o?.plan ? 'Seguir con el plan' : 'Terminar'}</button></div>`}</div>`;
}
