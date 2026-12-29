// Fijar una palabra o frase: una ronda de pasos cada vez más difíciles hoy y tres repasos cortos otros días.
import { html, useState, useEffect, useRef, Ico, Voz, Cab, Barra, Foto, Trad, Sonido, avisar, dominar, volver } from './ui.js';
import { S, A } from './almacen.js';
import { ficha, frasesCon, buscar } from './datos.js';
import { Tarjeta, Fonema, anota } from './practica.js';
import { repasar, vacia, mas, diaDe } from './srs.js';
import { decir, callar, puedeOir, puedeEscuchar, tono } from './voz.js';
import { Frase, PorPartes } from './frase.js';
import { Letras } from './deletreo.js';
export const RONDAS = 4; export const DIAS = [1, 3, 7];
const st = id => S.pref.fijar?.[id];
export const hoyFin = () => new Date().setHours(23, 59, 59, 999);
export const fijando = () => Object.entries(S.pref.fijar || {}).filter(([i, x]) => x.r >= 0 && x.r < RONDAS && ficha(i)).sort((a, b) => a[1].t - b[1].t).map(([id, x]) => ({ id, ...x, toca: x.t <= hoyFin() }));
export const fijadas = () => Object.entries(S.pref.fijar || {}).filter(([i, x]) => x.r >= RONDAS && ficha(i)).map(([id]) => id);
const PASOS = { v: ['eligeES', 'letras', 'dicta', 'habla', 'escribe', 'hueco', 'traduce', 'escribe!'], f: ['hueco', 'ordena', 'dicta', 'habla', 'escribe!'], x: ['elige', 'hueco', 'hueco!'], t: ['elige', 'ordena', 'escribe', 'escribe!'], d: ['ordena', 'dicta', 'habla', 'responde!'], j: ['eligeES', 'elige', 'habla', 'hueco!'], i: ['conoce', 'participio', 'letras', 'habla', 'tres', 'tres!'], p: ['par', 'habla', 'par'], w: ['corrige', 'corrige!'], r: ['', '!'], l: ['ordena', 'dicta', 'habla'] };
const CORTA = { v: ['dicta', 'hueco', 'habla', 'escribe!'], f: ['ordena', 'habla', 'escribe!'], d: ['habla', 'responde!'], i: ['tres!'], l: ['dicta', 'habla'] };
export function pasos(id, ronda) {
  const c = ficha(id), k = c.k, L = (ronda && CORTA[k]) || PASOS[k]; return L.map(m => [m.replace('!', ''), m.endsWith('!')]).filter(([m]) => !(m === 'dicta' && !puedeEscuchar()) && !(m === 'habla' && !puedeOir()) && !(m === 'letras' && (c.t.length < 3 || c.t.length > 12)) && !(k === 'v' && m === 'hueco' && !frasesCon(c.p.w).length) && !(k === 'j' && c.j.tipo === 'corto' && m === 'hueco'))
    .map(([m, fin]) => ({ id, o: { ...(m ? { modo: m } : {}), sinRepaso: true, prod: true, ...(fin ? { pista: false } : {}) }, fin }));
}
export const cuando = t => { const n = Math.round((new Date(diaDe(t) + 'T12:00') - new Date(diaDe(Date.now()) + 'T12:00')) / 864e5); return n < 1 ? 'hoy' : n === 1 ? 'mañana' : 'en ' + n + ' días'; };
export function Domina({ id }) {
  const c = ficha(id), [r0] = useState(() => { const x = st(id)?.r; return x > 0 && x < RONDAS ? x : 0; }), [cola, setCola] = useState(null), [i, setI] = useState(0), [mal, setMal] = useState(0), hecho = useRef(false), caja = useRef(); useEffect(() => callar, []);
  const fin = cola && i >= cola.length;
  useEffect(() => { if (!fin || hecho.current) return; hecho.current = true; const x = st(id) || { r: 0, t: 0 }; tono(2); A.puntos(30); A.saveReview({ ...repasar(S.rev[id] || vacia(id), mal > 1 ? 2 : 3), personal_note: S.rev[id]?.personal_note || '', saved_deep: !!S.rev[id]?.saved_deep, known: false });
    if (x.r < RONDAS && x.t <= hoyFin()) { const r = Math.max(0, x.r) + 1; A.fijar(id, { r, t: r < RONDAS ? mas(Date.now(), DIAS[r - 1]) : 0 }); } }, [fin]);
  if (!c) return html`<main class="pagina"><div class="ancho-max"><${Cab} t="Esa tarjeta ya no existe" atras="fijar"/></div></main>`;
  const v = c.k === 'v', en = v ? c.p.w : c.t, ej = v ? frasesCon(en).slice(0, 2) : [], sale = html`<button class="redondo" aria-label="Salir" onClick=${volver}><${Ico} n="x"/></button>`;
  const empieza = () => { const L = pasos(id, r0), otra = Object.keys(S.rev).filter(x => x !== id && x[0] === 'v' && S.rev[x].reps && !S.rev[x].known && ficha(x)); if (otra.length && L.length > 3) L.splice(-1, 0, { id: otra[Math.random() * otra.length | 0], o: {}, respiro: true }); callar(); setCola(L); };
  // Fallar un paso lo repite un poco después; el último hay que sacarlo sin pista.
  const evaluada = (e, res, n) => { const p = cola[i], ok = res.ok === null ? n > 1 : !!res.ok; if (ok) A.puntos(e.mc ? 5 : 10); if (!ok && !p.respiro) { setMal(m => m + 1); const q = [...cola]; q.splice(Math.min(q.length, i + (p.fin ? 1 : 2)), 0, p); if (p.fin && cola.length < 24) { const m = pasos(id, r0).find(x => /letras|dicta|ordena/.test(x.o.modo)); if (m) q.splice(i + 1, 0, m); } if (q.length < 28) setCola(q); } return anota(e, res, n); };
  const sigue = () => { setI(i + 1); caja.current?.scrollTo(0, 0); };
  if (!cola) return html`<main class="pagina"><div class="ancho-max"><header class="cab m-fijar"><button class="redondo" aria-label="Volver" onClick=${volver}><${Ico} n="atras"/></button><h1 lang="en">${en}</h1><p>${r0 ? `Repaso ${r0} de ${RONDAS - 1}` : 'Conócela bien antes de empezar'}</p></header>
    <div class="sombra conoce">${v && c.p.concreto && html`<${Foto} p=${c.p}/>`}${v ? html`<${Fonema} w=${en}/>` : html`<${Frase} t=${en} clase="en"/>`}<div class="botones"><${Voz} t=${en} txt="Escuchar"/><button class="voz" onClick=${() => decir(en, .55)}>Despacio</button></div><${Trad} abierta=${!r0 && !S.rev[id]?.reps}><p>${v ? c.p.es : c.s}</p><//></div>
    <button class="negro ancho empieza" onClick=${empieza}>${r0 ? 'Empezar el repaso' : 'Empezar'}</button>
    ${v && html`<section><h2>Letra a letra</h2><${Letras} w=${en}/></section>`}${ej.length > 0 && html`<section><h2>En una frase</h2>${ej.map(f => html`<div class="nota" key=${f.en}><${Frase} t=${f.en}/><${Trad}><p>${f.es}</p><//></div>`)}</section>`}<${PorPartes} t=${en}/></div></main>`;
  const x = st(id), queda = x?.r < RONDAS;
  return html`<div class="practica" ref=${caja}><header>${sale}<div><span lang="en">${en}</span><${Barra} v=${i} de=${cola.length}/></div><b>${Math.min(i + 1, cola.length)}/${cola.length}</b><${Sonido}/></header>
    ${!fin ? html`<${Tarjeta} key=${i} item=${cola[i]} feed evaluada=${evaluada} siguiente=${sigue} salta=${sigue} sabida=${volver}/>` : html`<div class="final"><h2>${queda ? 'Por hoy la tienes' : 'Fijada'}</h2><div class="rondas" role="img" aria-label=${`Ronda ${Math.min(RONDAS, x?.r || 0)} de ${RONDAS}`}>${Array.from({ length: RONDAS }, (_, k) => html`<i class=${k < x?.r ? 'si' : ''}></i>`)}</div>
      <p>${queda ? `Lo que la fija de verdad es recordarla otro día. Vuelve ${cuando(x.t)}: serán dos minutos.` : 'La has recordado en cuatro días distintos. Seguirá saliendo de vez en cuando en tus repasos.'}</p>${mal > 0 && html`<p class="gris">${mal === 1 ? 'Has repetido 1 paso.' : `Has repetido ${mal} pasos.`}</p>`}
      <button class="negro" onClick=${volver}>Terminar</button><button class="plano" onClick=${() => { hecho.current = true; setI(0); setMal(0); setCola(pasos(id, 0)); }}>Otra ronda ahora</button></div>`}</div>`;
}
const Fila = ({ id, nota, quita }) => { const f = ficha(id); return html`<div class="linea2"><button onClick=${() => dominar(id)}><span><b lang="en">${f.t}</b><small>${nota || f.s}</small></span><${Ico} n="sigue"/></button>${quita && html`<button class="redondo" aria-label=${'Quitar ' + f.t} onClick=${quita}><${Ico} n="x"/></button>`}</div>`; };
export function Fijar() {
  const [q, setQ] = useState(''), F = fijando(), R = q.trim() ? buscar(q.trim(), '', 6).l : [], G = Object.keys(S.rev).filter(i => S.rev[i].saved_deep && ficha(i) && !(st(i)?.r >= 0)), H = fijadas();
  return html`<${Cab} t="Fijar palabras" sub="Elige una y practícala hasta que salga sola: hoy, mañana, a los 3 días y a los 7." atras="inicio" clase="m-fijar"/>
    <div class="busca"><${Ico} n="lupa"/><input id="fq" type="search" aria-label="Busca la palabra que quieres fijar" placeholder="Busca en inglés o español" autocapitalize="off" autocorrect="off" value=${q} onInput=${e => setQ(e.target.value)}/></div>${q.trim() && (R.length ? html`<div class="lista">${R.map(o => html`<${Fila} key=${o.w} id=${'v:' + o.w}/>`)}</div>` : html`<p>No está en el diccionario. Prueba con la forma base: go, no went.</p>`)}
    ${F.length > 0 && html`<section><h2>En marcha</h2><div class="lista">${F.map(x => html`<${Fila} key=${x.id} id=${x.id} nota=${(x.r ? `${x.r} de ${RONDAS} días. ` : 'Sin empezar. ') + (x.toca ? 'Toca hoy' : 'Vuelve ' + cuando(x.t))} quita=${() => { A.fijar(x.id, { r: -1 }); avisar('Quitada de Fijar palabras', ['Deshacer', () => A.fijar(x.id, { r: x.r, t: x.t })]); }}/>`)}</div></section>`}
    ${G.length > 0 && html`<section><h2>De tus guardadas</h2><div class="lista">${G.slice(0, 30).map(i => html`<${Fila} key=${i} id=${i}/>`)}</div></section>`}${H.length > 0 && html`<section><h2>Fijadas (${H.length})</h2><div class="lista">${H.map(i => html`<${Fila} key=${i} id=${i}/>`)}</div></section>`}${!F.length && !G.length && !H.length && !q && html`<p>Busca una palabra arriba, o toca «Guardar» en cualquier tarjeta y la verás aquí.</p>`}`;
}
