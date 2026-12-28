// Sesión de práctica: una tarjeta por pantalla. Escuchar o leer, intentar, comparar y evaluarse.
import { html, useState, useEffect, useRef, Ico, Voz, Barra, useDatos } from './ui.js';
import { S, A } from './almacen.js';
import { D, ficha, baraja } from './datos.js';
import { vacia, repasar, motivo, plazo } from './srs.js';
import { igual, difer, hueco, limpio, plano } from './texto.js';
import { TIEMPOS, VERBOS, PERSONAS, FORMAS, frase, valeTiempo } from './tiempos.js';
import { decir, callar, oir, puedeOir } from './voz.js';
const azar = a => a[Math.random() * a.length | 0], palabras = s => s.split(/\s+/);
const desordena = w => { let b = baraja(w), n = 0; while (b.join() === w.join() && n++ < 5) b = baraja(w); return b; };

// Decide el ejercicio según lo asentada que esté la tarjeta: reconocer, luego producir.
function ejercicio(id) {
  const c = ficha(id), r = S.rev[id], n = r?.reps || 0; if (!c) return null; const e = { ...c, motivo: motivo(r), r: r || vacia(id) };
  if (c.k === 'v') {
    const { p } = c, sig = o => o.ke.split(/, */), mio = sig(p), pool = (D.temas.find(t => t.id === p.tema)?.w || D.temas.at(-1).w).map(w => D.pal.get(w));
    const vec = baraja(pool.filter(o => o.w !== p.w && o.es && (!o.em || o.em !== p.em) && !sig(o).some(x => mio.includes(x)))).slice(0, 3);
    const m = n ? ['oye', 'escribe', 'dicta'][(n - 1) % 3] : 'elige';
    return { ...e, modo: m, en: p.w, es: p.es, ops: baraja([p, ...vec]), pide: { elige: '¿Cómo se dice?', oye: '¿Qué has oído?', escribe: 'Escríbelo en inglés', dicta: 'Escribe lo que oyes' }[m] };
  }
  if (c.k === 't') {
    const v = azar(VERBOS), per = azar(PERSONAS), f = frase(c.T, c.f, per, v), m = n ? ['escribe', 'ordena'][(n - 1) % 2] : 'elige';
    const otros = baraja(TIEMPOS.filter(t => t.id !== c.T.id)).sort((a, b) => (b.g === c.T.g) - (a.g === c.T.g)).slice(0, 3).map(t => { const x = frase(t, c.f, per, v, false).en; return x.slice(0, -1) + ' ' + c.T.t[0] + x.slice(-1); });
    return { ...e, v, modo: m, ...f, ops: baraja([f.en, ...otros]), pide: { elige: 'Elige la traducción correcta', escribe: 'Tradúcela al inglés', ordena: 'Ordena la frase' }[m] };
  }
  if (c.k === 'i') return { ...e, modo: 'tres', en: [c.v.b, c.v.pas, c.v.par].join(', ').replace(/\//g, ' or '), es: c.v.es, pide: 'Escribe pasado y participio' };
  if (c.k === 'p') { const a = Math.random() < .5; return { ...e, modo: 'par', en: a ? c.q.a : c.q.b, es: a ? c.q.ea : c.q.eb, ops: [c.q.a, c.q.b], pide: '¿Cuál has oído?' }; }
  const m = ['hueco', 'dicta', 'ordena', 'escribe', 'habla'][n % 5];
  return { ...e, modo: m, en: c.u.en, es: c.u.es, pide: { hueco: '¿Qué falta?', dicta: 'Escribe lo que oyes', ordena: 'Ordena la frase', escribe: 'Dilo en inglés', habla: 'Escucha y dila en voz alta' }[m] };
}
function corrige(e, t) {
  if (e.modo === 'elige' || e.modo === 'oye' || e.modo === 'par') return { ok: t === e.en, mc: e.modo !== 'par' };
  if (e.k === 't') { const ok = valeTiempo(t, e.en, e.T); return { ok, partes: ok ? 0 : difer(e.en, t).partes }; }
  if (e.k === 'v') { if (igual(t, e.en)) return { ok: true }; const o = D.pal.get(t.trim().toLowerCase()); return e.modo === 'escribe' && o?.es && plano(o.es.split(',')[0]) === plano(e.es.split(',')[0]) ? { ok: true, extra: 'También vale. La tarjeta pedía «' + e.en + '».' } : { ok: false, partes: difer(e.en, t).partes }; }
  if (e.modo === 'hueco') { const ok = igual(t, e.u.answer); return { ok, partes: ok ? 0 : [[t, 'del'], [e.u.answer, 'ins']] }; }
  const alt = [e.en, e.u.formal, e.u.colo, ...(e.u.par || '').split('|')].filter(Boolean), d = difer(e.en, t);
  if (e.modo === 'escribe') return { ok: alt.some(a => igual(a, t)), partes: d.partes, libre: true };
  return { ok: e.modo === 'habla' ? d.nota >= .75 : d.ok, partes: d.ok ? 0 : d.partes };
}
export const Partes = ({ p }) => html`<p class="partes" lang="en">${p.map(([w, k], i) => html`<span key=${i}>${k === 'ok' ? w : k === 'del' ? html`<del>${w}</del>` : html`<ins>${w}</ins>`} </span>`)}</p>`;

function Ordena({ e, listo }) {
  const [fi] = useState(() => desordena(palabras(e.en))), [pu, setPu] = useState([]);
  return html`<div class="frase-orden" lang="en">${pu.length ? pu.map((i, n) => html`<button key=${i} onClick=${() => setPu(pu.filter((_, k) => k !== n))}>${fi[i]}</button>`) : html`<span class="gris" lang="es">Toca las palabras en orden</span>`}</div>
    <div class="fichas" lang="en">${fi.map((w, i) => html`<button key=${i} disabled=${pu.includes(i)} onClick=${() => { const q = [...pu, i]; setPu(q); if (q.length === fi.length) listo(q.map(j => fi[j]).join(' ')); }}>${w}</button>`)}</div>`;
}
function Escribe({ e, listo }) {
  const [t, setT] = useState(''), [u, setU] = useState(''), [pista, setP] = useState(false), r = useRef(), tres = e.modo === 'tres';
  const env = ev => { ev.preventDefault(); if (!t.trim() || (tres && !u.trim())) return r.current.focus(); listo(tres ? t + ', ' + u : t, pista); };
  const at = { type: 'text', lang: 'en', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false, class: 'en' };
  const op = e.modo === 'hueco' && e.u.opts ? e.u.opts.split('|') : 0, ayuda = tres ? e.v.pas[0] + '… / ' + e.v.par[0] + '…' : e.k === 't' ? e.T.f[Object.keys(FORMAS).indexOf(e.f)] : e.modo === 'dicta' ? e.es : e.k === 'f' ? 'Usa: ' + e.u.chunk : e.en[0] + ' ' + '· '.repeat(Math.max(0, e.en.length - 1));
  return html`<form onSubmit=${env}>
    <label for="resp">${tres ? 'Pasado' : 'Tu respuesta'}</label><input id="resp" ref=${r} ...${at} value=${t} onInput=${x => setT(x.target.value)}/>
    ${tres && html`<label for="resp2">Participio</label><input id="resp2" ...${at} value=${u} onInput=${x => setU(x.target.value)}/>`}
    ${pista && (op ? html`<div class="fichas" lang="en">${op.map(o => html`<button type="button" key=${o} onClick=${() => listo(o, true)}>${o}</button>`)}</div>` : html`<p class="pista">${ayuda}</p>`)}
    <button class="negro">Comprobar</button>
    <div class="dos"><button type="button" class="plano" disabled=${pista} onClick=${() => setP(true)}>${op ? 'Ver opciones' : 'Dame una pista'}</button><button type="button" class="plano" onClick=${() => listo('', true)}>No la sé</button></div></form>`;
}
function Habla({ listo }) {
  const [m, setM] = useState(''), [on, setOn] = useState(false), para = useRef();
  const graba = () => { if (on) return para.current(); setOn(true); setM('Te escucho…'); para.current = oir(t => { setOn(false); listo(t); }, x => { setOn(false); setM(x); }); };
  return html`<p role="status" class="gris">${m}</p>${puedeOir() && html`<button class="negro" onClick=${graba}>${on ? 'Parar' : 'Grabar mi voz'}</button>`}<button class=${puedeOir() ? 'plano' : 'negro'} onClick=${() => listo(null)}>Ya la he dicho</button>`;
}
export function Diseccion({ e }) {
  if (e.k === 'v') return html`${e.p.ipa && html`<p class="ipa">/${e.p.ipa}/</p>`}${e.p.auto && html`<p class="gris">Traducción automática: contrástala si algo no encaja.</p>`}`;
  if (e.k === 't') return html`<div class="nota"><b>${e.T.i}</b><p>${e.T.f[Object.keys(FORMAS).indexOf(e.f)]}</p></div><div class="nota"><b>Cuándo</b><p>${e.T.uso}</p></div><div class="nota"><b>Ojo</b><p>${e.T.ojo}</p></div>`;
  if (e.k === 'p') return html`<div class="dos">${[[e.q.a, e.q.ea], [e.q.b, e.q.eb]].map(([w, s]) => html`<div class="nota" key=${w}><${Voz} t=${w} txt=${w}/><p>${s}</p></div>`)}</div><p>${e.q.n}</p>`;
  if (e.k !== 'f') return null;
  const { u } = e, [mal, por] = u.trap.split('|'), [en, son] = u.link.split('|');
  return html`${mal && html`<div class="nota"><b>Trampa desde el español</b><p class="mal" lang="en">${mal}</p><p>${por}</p></div>`}
    ${u.nota && html`<div class="nota"><b>Uso (${u.reg})</b><p>${u.nota}</p></div>`}
    ${son && html`<div class="nota"><b>Cómo suena</b><p class="enlace" lang="en">${en}</p><p>${son}</p></div>`}
    ${(u.formal || u.colo) && html`<div class="nota"><b>Más formal</b><p lang="en">${u.formal}</p><b>Más coloquial</b><p lang="en">${u.colo}</p></div>`}`;
}
function Tarjeta({ id, evaluada }) {
  const [e] = useState(() => ejercicio(id)), [res, setRes] = useState(null), t0 = useRef(Date.now()), fin = useRef(), audio = e.modo === 'oye' || e.modo === 'dicta' || e.modo === 'par' || e.modo === 'habla';
  useEffect(() => { if (audio) decir(e.en); return callar; }, []);
  const listo = (t, pista) => {
    if (res) return; let c = t === null ? { ok: null } : t === '' ? { ok: false, nada: true } : e.modo === 'tres' ? tres(t) : corrige(e, t);
    setRes({ ...c, t: t || '', pista, ms: Math.min(12e4, Date.now() - t0.current) }); if (e.modo !== 'par') decir(e.en, 0, true); setTimeout(() => fin.current?.focus(), 50);
  };
  const tres = t => { const [a, b] = t.split(', '), v = (x, y) => y.split('/').some(z => igual(z, x)), ok = v(a, e.v.pas) && v(b, e.v.par); return { ok, partes: ok ? 0 : [[a, v(a, e.v.pas) ? 'ok' : 'del'], [b, v(b, e.v.par) ? 'ok' : 'del']] }; };
  const sug = !res ? 0 : res.ok === false ? 1 : res.ok === null ? 0 : res.pista ? 2 : 3;
  const nota = n => { callar(); evaluada(e, res, n); };
  const img = e.k === 'v' ? e.p.em : e.k === 't' ? e.v.em : '';
  const titulo = e.modo === 'hueco' && !res ? html`<h2 class="en" lang="en">${(m => html`${e.en.slice(0, m.index + m[1].length)}<span class="hueco"></span>${e.en.slice(m.index + m[1].length + m[2].length)}`)(hueco(e.u).exec(e.en))}</h2><p>${e.es}</p>`
    : e.modo === 'tres' && !res ? html`<h2 class="en" lang="en">${e.v.b}</h2><p>${e.es}</p>` : res ? html`<h2 class="en" lang="en">${e.modo === 'tres' ? e.en.replace(/ or /g, '/') : e.en}</h2><p>${e.es}</p>`
      : audio ? html`<button class="altavoz" aria-label="Escuchar otra vez" onClick=${() => decir(e.en)}><${Ico} n="voz"/></button>${e.modo === 'habla' && html`<h2 class="en" lang="en">${e.en}</h2>`}` : html`<h2>${e.es}</h2>`;
  return html`<div class="tarjeta"><div class=${'cara k' + e.k}>
      <p class="mot">${e.motivo}${e.k === 't' ? html`<b>${e.T.n}, ${FORMAS[e.f].toLowerCase()}</b>` : ''}</p>
      ${img && !(audio && !res) && html`<div class="img" aria-hidden="true">${img}</div>`}${titulo}
      ${res && html`<${Voz} t=${e.en} txt="Escuchar"/>`}</div>
    <div class="abajo">${!res ? html`<h3>${e.pide}</h3>${e.modo === 'elige' || e.modo === 'oye' || e.modo === 'par'
      ? html`<div class="opciones">${e.ops.map(o => { const w = o.w || o; return html`<button key=${w} lang=${e.modo === 'oye' ? 'es' : 'en'} onClick=${() => listo(w)}>${e.modo === 'oye' ? html`<span class="mini">${o.em}</span>${o.es}` : w}</button>`; })}</div><button class="plano" onClick=${() => listo('', true)}>No la sé</button>`
      : e.modo === 'ordena' ? html`<${Ordena} e=${e} listo=${listo}/><button class="plano" onClick=${() => listo('', true)}>No la sé</button>` : e.modo === 'habla' ? html`<${Habla} listo=${listo}/>` : html`<${Escribe} e=${e} listo=${listo}/>`}`
      : html`<h3 ref=${fin} tabindex="-1" class=${res.ok ? 'bien' : res.ok === false && !res.nada ? 'fallo' : ''}>${res.ok ? 'Correcto' : res.nada ? 'Así se dice' : res.ok === null ? 'Compárate con el modelo' : res.libre ? 'Compara tu versión' : res.mc || e.modo === 'par' ? 'No es esa' : 'Casi'}</h3>
        ${res.extra && html`<p>${res.extra}</p>`}
        ${!res.ok && !res.nada && (res.partes ? html`<${Partes} p=${res.partes}/>` : res.t && html`<p class="partes" lang="en"><del>${res.t}</del></p>`)}
        ${res.libre && !res.ok && html`<button class="plano" onClick=${() => setRes({ ...res, ok: true })}>Mi versión también es válida</button>`}
        <${Diseccion} e=${e}/>
        <details class="nota"><summary>${e.r.personal_note ? 'Tu nota' : 'Añadir nota'}</summary><textarea id="nota" aria-label="Nota personal" rows="3" onChange=${x => { const n = x.target.value; e.r = { ...e.r, personal_note: n }; A.saveReview({ ...(S.rev[id] || vacia(id)), personal_note: n }); }}>${e.r.personal_note}</textarea></details>`}</div>
    ${res && html`<div class="notas"><p>¿Cómo te ha salido?</p><div>${['Otra vez', 'Difícil', 'Bien', 'Dominado'].map((n, i) => { const tope = i === 3 && res.mc; return html`<button key=${n} class=${sug === i + 1 ? 'sug' : ''} disabled=${tope} onClick=${() => nota(i + 1)}>${n}<small>${tope ? 'escríbela antes' : plazo(repasar(e.r, i + 1).interval_days)}</small></button>`; })}</div></div>`}</div>`;
}
export function Practica({ lista, titulo, salir }) {
  useDatos(); const [cola, setCola] = useState(() => lista.filter(ficha)), [i, setI] = useState(0), [hechas, setH] = useState([]);
  const evaluada = (e, res, n) => {
    A.saveReview(repasar(S.rev[e.id] || vacia(e.id), n));
    A.logAttempt({ card_id: e.id, mode: e.modo, correct: res.ok === null ? n > 1 : !!res.ok, self_score: n, user_input: res.t, response_ms: res.ms });
    setH([...hechas, { id: e.id, t: e.t, n }]); if (n === 1 && !cola.slice(i + 1).includes(e.id)) setCola([...cola, e.id]); setI(i + 1); document.querySelector('.practica').scrollTop = 0;
  };
  const mal = [...new Map(hechas.filter(h => h.n < 3).map(h => [h.id, h])).values()];
  return html`<div class="practica"><header><button class="redondo" aria-label="Salir de la práctica" onClick=${salir}><${Ico} n="x"/></button><div><span>${titulo}</span><${Barra} v=${i} de=${cola.length}/></div><b>${Math.min(i + 1, cola.length)}/${cola.length}</b></header>
    ${i < cola.length ? html`<${Tarjeta} key=${i + cola[i]} id=${cola[i]} evaluada=${evaluada}/>` : html`<div class="final"><div class="img" aria-hidden="true">${mal.length ? '💪' : '🎯'}</div><h2>${new Set(hechas.map(h => h.id)).size} tarjetas trabajadas</h2>
      ${mal.length ? html`<p>Estas volverán antes:</p><ul>${mal.map(h => html`<li key=${h.id}>${h.t}</li>`)}</ul><button class="negro" onClick=${() => { setCola(mal.map(h => h.id)); setI(0); setH([]); }}>Repetir las difíciles</button>` : html`<p>Todas te han salido bien. Volverán cuando toque.</p>`}
      <button class=${mal.length ? 'plano' : 'negro'} onClick=${salir}>Terminar</button></div>`}</div>`;
}
