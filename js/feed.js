// «Para ti»: desliza y sale otra actividad. Mezcla lo nuevo, lo vencido y lo que fallaste hace un momento.
import { html, useState, useEffect, useRef, Ico, Sonido, Hoja, Interruptor, Elige, Seg, Voz, useDatos, ir, ve } from './ui.js';
import { S, A, adulto, emo } from './almacen.js';
import { D, ids, ficha, NIV, baraja, vencidas } from './datos.js';
import { empezados } from './camino.js';
import { Tarjeta, anota, peldano, inversa, Pausas } from './practica.js';
import { prueba } from './reglas.js';
import { decir, suena, puedeOir, puedeEscuchar, tono, callar } from './voz.js';
import { diaDe } from './srs.js';
export const ACTIV = [['palabras', 'Palabras', 6], ['verdad', 'Verdadero o falso', 1.2], ['parejas', 'Parejas', 1], ['tiempos', 'Tiempos verbales', 2], ['elegir', 'Elegir el tiempo', 1.6], ['irregulares', 'Verbos irregulares', .8], ['frases', 'Frases y trampas', 2], ['calle', 'Inglés de la calle', 1.6], ['escucha', 'Sonidos parecidos', .7], ['hablar', 'Hablar', 1.2], ['historias', 'Historias', .7], ['curiosos', 'Curiosidades', .6], ['errores', 'Mis errores', 1.6]];
const nl = l => NIV.indexOf(l), azar = a => a[Math.random() * a.length | 0];
export const nuevas = (tema, n = 40) => { const niv = S.perfil.current_level_num - 1, mias = tema ? [] : Object.keys(S.rev).filter(i => i[0] === 'v' && S.rev[i].saved_deep && !S.rev[i].reps && !S.rev[i].known && ficha(i)), L = ids.v(tema).filter(i => !mias.includes(i)).filter(i => !S.rev[i]?.reps && !S.rev[i]?.known); const c = L.filter(i => { const d = nl(ficha(i).lv) - niv; return d <= 0 && d >= -1; }); return [...baraja(mias), ...baraja(c.length > 5 ? c : [...L].sort((a, b) => Math.abs(nl(ficha(a).lv) - niv) - Math.abs(nl(ficha(b).lv) - niv)).slice(0, n))]; };
export function Parejas({ ws, activa, fin }) {
  const [L] = useState(() => baraja(ws)), [R] = useState(() => baraja(ws)), [a, setA] = useState(''), [b, setB] = useState(''), [ok, setOk] = useState([]), [mal, setMal] = useState(''), P = w => D.pal.get(w);
  const mira = (x, y) => { setA(x); setB(y); if (!x || !y) return; const bien = x === y; tono(bien ? 1 : 0); if (bien) { const n = [...ok, x]; setOk(n); setA(''); setB(''); if (n.length === ws.length) fin(); } else { setMal(x + y); A.logAttempt({ card_id: 'v:' + x, mode: 'parejas', correct: false, self_score: 1, user_input: P(y).es, expected: P(x).es, error_type: 'vocab', response_ms: 2000 }); setTimeout(() => { setMal(''); setA(''); setB(''); }, 500); } };
  return html`<div class="parejas"><div>${L.map(w => html`<button key=${w} lang="en" disabled=${ok.includes(w)} class=${a === w ? mal ? 'no' : 'el' : ''} onClick=${() => { suena(w); mira(w, b); }}>${w}</button>`)}</div><div>${R.map(w => html`<button key=${w} disabled=${ok.includes(w)} class=${b === w ? mal ? 'no' : 'el' : ''} onClick=${() => mira(a, w)}>${P(w).es.split(',')[0]}</button>`)}</div></div>`;
}
export function Historia({ h, fin }) {
  const [dos, setDos] = useState(ve()), [v, setV] = useState({}), [r, setR] = useState(''), [ops] = useState(() => baraja(h.ops)), ok = r === h.ops[0];
  return html`<div class="historia"><h2 class="en" lang="en">${emo(h.e)}${h.t}</h2><button class="voz" onClick=${() => decir(h.f.map(x => x[0]).join(' '))}><${Ico} n="voz"/>Escuchar entera</button>
    ${h.f.map(([en, es], i) => html`<button key=${i} class="linea-h" onClick=${() => { decir(en); setV({ ...v, [i]: !v[i] }); }}><b lang="en">${en}</b>${!!v[i] !== dos && html`<span>${es}</span>`}</button>`)}<p class="gris">Toca una frase para oírla y ${dos ? 'ocultar o ver' : 'ver'} qué significa.</p><button class="plano izq" onClick=${() => { setDos(!dos); setV({}); }}>${dos ? 'Ocultar la traducción' : 'Ver toda la traducción'}</button>
    <h3 lang="en">${h.q}</h3>${(dos || r) && html`<p>${h.qes}</p>`}<div class="opciones" lang="en">${ops.map(o => html`<button key=${o} disabled=${!!r} class=${r && (o === h.ops[0] ? 'si' : o === r ? 'no' : '')} onClick=${() => { setR(o); tono(o === h.ops[0] ? 1 : 0); A.logAttempt({ card_id: 'h:' + h.t, mode: 'historia', correct: o === h.ops[0], user_input: o, response_ms: 30000 }); fin(o === h.ops[0]); }}><span>${o}${r && html`<small lang="es">${h.oes[o]}</small>`}</span></button>`)}</div>${r && html`<p class=${ok ? 'bien' : 'fallo'}><b>${ok ? '¡Lo has pillado!' : 'Era: ' + h.ops[0]}</b></p>`}</div>`;
}
const Fiesta = ({ n }) => html`<div class="fiesta" key=${n} aria-hidden="true">${['🎉', '⭐', '🔥', '💛', '✨', '🎈', '⭐', '🎉'].map((e, i) => html`<i key=${i} style=${{ left: 6 + i * 12 + '%', animationDelay: i * .05 + 's' }}>${e}</i>`)}</div>`;

export function Feed() {
  useDatos(); const caja = useRef(), G = useRef({ pend: [], rec: [], n: 0, meta: false }), [L, setL] = useState([]), [act, setAct] = useState(0), [combo, setCombo] = useState(0), [ganado, setG] = useState(0), [fi, setFi] = useState(0), [aj, setAj] = useState(false), cfg = S.pref.feed;
  const crea = () => {
    const g = G.current, n = g.n++, k = g.pend.findIndex(p => p.en <= n); if (k >= 0) return { ...g.pend.splice(k, 1)[0].it, n };
    const hechas = S.log.filter(a => diaDe(Date.parse(a.created_at)) === diaDe(Date.now())).length; if (!g.meta && n > 5 && hechas >= S.perfil.daily_goal_min * 3 && !sessionStorage.getItem('meta')) { g.meta = true; try { sessionStorage.setItem('meta', 1); } catch (e) { } return { tipo: 'meta', n }; }
    // Cada día pesan más unas actividades que otras: la mezcla no se repite.
    const dia = Math.floor(Date.now() / 864e5), niv = S.perfil.current_level_num - 1, nuevo = i => !g.rec.includes(i) && !S.rev[i]?.known, T = ACTIV.filter(([id]) => cfg[id] !== false && (id !== 'hablar' || (puedeOir() && S.pref.sonido)) && (id !== 'escucha' || puedeEscuchar()) && (id !== 'calle' || niv > 0)).map(([id, t, w], i) => [id, t, id === 'palabras' ? w : w * [1, .5, 1.6, 2.6][(dia * 5 + i * 3) % 4]]), usa = (id, o) => { g.rec = [id, ...g.rec].slice(0, 40); return { tipo: 't', id, o, n }; };
    for (let it = 0; it < 12; it++) {
      let x = Math.random() * T.reduce((s, t) => s + t[2], 0), t = T.find(q => (x -= q[2]) <= 0)?.[0] || 'palabras'; if (t === g.ult && t !== 'palabras') continue; g.ult = t;
      const due = p => vencidas(S.rev).filter(i => i[0] === p && nuevo(i)), sac = (p, l) => { const d = due(p); if (d.length && Math.random() < .5) return d[0]; const c = l.filter(i => nuevo(i) && nl(ficha(i).lv) <= niv + 1), nn = c.filter(i => !S.rev[i]?.reps); return azar(nn.length ? nn : c); };
      if (t === 'palabras') { const d = cfg.tema ? [] : due('v'), id = d.length && Math.random() < .4 ? d[0] : nuevas(cfg.tema).find(nuevo) || azar(ids.v(cfg.tema).filter(nuevo)); if (id) return usa(id); }
      if (t === 'verdad') { const id = nuevas(cfg.tema).find(nuevo); if (id) return usa(id, { modo: 'verdad' }); }
      if (t === 'parejas') { const vis = baraja(Object.keys(S.rev).filter(i => i[0] === 'v' && S.rev[i].reps && !S.rev[i].known && ficha(i))), ws = [], se = new Set(); for (const i of [...vis, ...nuevas(cfg.tema)]) { const w = i.slice(2), es = D.pal.get(w).es.split(',')[0]; if (!se.has(es)) { se.add(es); ws.push(w); } if (ws.length === 5) break; } return { tipo: 'parejas', ws, n }; }
      if (t === 'tiempos') { const Z = empezados(), id = sac('t', Z.length ? Z.flatMap(T => ids.t(T)) : ids.t('', NIV[niv])); if (id) return usa(id); }
      if (t === 'elegir') { const Z = empezados(), id = sac('x', ids.x().filter(i => !Z.length || Z.includes(ficha(i).q.T))); if (id) return usa(id); }
      if (t === 'irregulares' || t === 'frases' || t === 'calle' || t === 'escucha') { const id = { irregulares: () => sac('i', ids.i()), frases: () => sac('f', ids.f()), calle: () => sac('j', ids.j()), escucha: () => sac('p', ids.p()) }[t](); if (id) return usa(id); }
      if (t === 'hablar') { const id = Math.random() < .5 ? sac('f', ids.f()) : nuevas(cfg.tema).find(nuevo); if (id) return usa(id, { modo: 'habla' }); }
      if (t === 'historias') { const H = D.historias.filter(h => Math.abs(nl(h.lv) - niv) <= 1 && !g.rec.includes(h.t)); if (H.length) { const h = azar(H); g.rec.unshift(h.t); return { tipo: 'historia', h, n }; } }
      if (t === 'curiosos') { const H = D.datos.filter(d => !g.rec.includes(d.en)); if (H.length) { const d = azar(H); g.rec.unshift(d.en); return { tipo: 'dato', d, n }; } }
      if (t === 'errores') { const id = prueba(10).map(x => x.id).find(nuevo); if (id) return usa(id, { prod: true }); }
    }
    return usa(azar(ids.v()));
  };
  useEffect(() => { setL([crea(), crea(), crea()]); }, []);
  useEffect(() => { if (L.length && act >= L.length - 2) setL([...L, crea(), crea()]); }, [act, L.length]);
  const mira = () => { const c = caja.current, n = Math.round(c.scrollTop / c.clientHeight); if (n !== act) { document.activeElement?.blur?.(); setAct(n); } };
  const baja = d => { const c = caja.current; c.scrollTo({ top: (act + d) * c.clientHeight, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  useEffect(() => { const f = e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); baja(1); } if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); baja(-1); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  const gana = ok => { if (!ok) return setCombo(0); const c = combo + 1, p = 10 + Math.min(10, c); setCombo(c); setG(ganado + p); A.puntos(p, c); if (c % 5 === 0) { setFi(fi + 1); tono(2); } };
  const evaluada = it => (e, res, n) => {
    const id = anota(e, res, n), g = G.current, ok = res.ok || (res.ok === null && n > 1); gana(ok); const en = d => g.n + d, pel = peldano(e, ok);
    if (pel) g.pend.push({ en: en(1), it: { tipo: 't', id: e.id, o: { modo: pel } } }); else if (!ok) g.pend.push({ en: en(2), it: { tipo: 't', id: e.id, o: { prod: true } } }); else if (e.k === 'v' && (e.mc || e.modo === 'habla')) g.pend.push({ en: en(1), it: { tipo: 't', id: e.id, o: { modo: inversa(e.modo === 'verdad' || e.modo === 'habla' ? 'eligeES' : e.modo) } } }); return id;
  };
  const refuerza = (e, res, ej) => { const g = G.current; g.pend = g.pend.filter(p => p.it.id !== e.id); setL([...L.slice(0, act + 1), ...ej.map(x => ({ tipo: 't', ...x, n: g.n++ })), crea()]); setTimeout(() => baja(1), 60); };
  const pinta = (it, i) => {
    const a = i === act, sig = () => baja(1);
    if (it.tipo === 't') return html`<${Tarjeta} item=${{ id: it.id, o: it.o }} feed activa=${a} evaluada=${evaluada(it)} siguiente=${sig} salta=${sig} refuerza=${refuerza} sabida=${() => { G.current.pend = G.current.pend.filter(p => p.it.id !== it.id); setTimeout(sig, 350); }}/>`;
    if (it.tipo === 'parejas') return html`<div class="tarjeta ki otra"><h2>Une las parejas</h2><${Parejas} ws=${it.ws} fin=${() => { gana(true); setTimeout(sig, 600); }}/></div>`;
    if (it.tipo === 'historia') return html`<div class="tarjeta kv otra"><${Historia} h=${it.h} fin=${gana}/><button class="negro ancho" onClick=${sig}>Siguiente</button></div>`;
    if (it.tipo === 'dato') return html`<div class="tarjeta kj otra dato">${!adulto() && html`<div class="img" aria-hidden="true">${it.d.e}</div>`}<h2>${it.d.t}</h2><${Voz} t=${it.d.en} txt=${it.d.en}/><button class="negro ancho" onClick=${sig}>Siguiente</button></div>`;
    return html`<div class="tarjeta kj otra dato">${!adulto() && html`<div class="img" aria-hidden="true">🏁</div>`}<h2>Objetivo de hoy cumplido</h2><p>Puedes parar aquí con la conciencia tranquila: repartir en varios días fija más que alargar uno. O seguir, claro.</p><button class="negro ancho" onClick=${sig}>Sigo un rato</button><button class="blanco ancho" onClick=${() => ir('inicio')}>Lo dejo por hoy</button></div>`;
  };
  return html`<div class="feed"><header><span class="racha" aria-label=${combo + ' aciertos seguidos'}>${adulto() ? html`<small>Racha</small> ${combo}` : '🔥 ' + combo}</span><b role="status">${ganado} puntos</b><button class="redondo" aria-label="Elegir actividades" onClick=${() => setAj(true)}><${Ico} n="rueda"/></button><${Sonido}/></header>
    <div class="tira" ref=${caja} onScroll=${mira}>${L.map((it, i) => html`<article key=${it.n} class="toma" aria-hidden=${i !== act}>${Math.abs(i - act) <= 2 && pinta(it, i)}</article>`)}</div>${fi > 0 && !adulto() && html`<${Fiesta} key=${fi} n=${fi}/>`}
    <${Hoja} abierta=${aj} cerrar=${() => { setAj(false); G.current.rec = []; setL([...L.slice(0, act + 1), crea(), crea()]); }} titulo="¿Qué quieres que salga?"><${Pausas}/><${Elige} id="ft" etiqueta="Tema de las palabras" valor=${cfg.tema || ''} ops=${[['', 'Todos'], ...D.temas.map(t => [t.id, emo(t.e) + t.n])]} cambia=${v => A.savePref({ feed: { ...cfg, tema: v } })}/>
      ${ACTIV.map(([id, t]) => html`<${Interruptor} key=${id} id=${'fa' + id} t=${t} on=${cfg[id] !== false} cambia=${v => A.savePref({ feed: { ...S.pref.feed, [id]: v } })}/>`)}<//></div>`;
}
