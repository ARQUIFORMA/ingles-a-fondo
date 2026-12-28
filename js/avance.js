// Lo que se ha avanzado: palabras aprendidas por fecha, hitos y pantalla de evolución. Todo sale del registro de intentos.
import { html, useState, useMemo, Ico, Barra, ir, avisar } from './ui.js';
import { S, A, adulto, emo } from './almacen.js';
import { D, ids, ficha, NIV } from './datos.js';
import { diaDe, mas, DIA } from './srs.js';
import { errores } from './errores.js';
const hoyMs = () => new Date().setHours(12, 0, 0, 0), num = n => n.toLocaleString('es');
// Aprendida = acertada en dos días distintos. Nunca baja: el gráfico solo cuenta lo conseguido.
let memo = {};
export function avance() {
  if (memo.log === S.log && memo.rev === S.rev) return memo;
  const uno = new Map(), dos = new Map(), dias = new Map(), pri = S.log.length ? Date.parse(S.log[0].created_at) : Date.now();
  for (const a of S.log) { const t = Date.parse(a.created_at), d = diaDe(t); dias.set(d, (dias.get(d) || 0) + 1); if (!a.correct || !/^[vtifpjxr]:/.test(a.card_id) || dos.has(a.card_id)) continue; const u = uno.get(a.card_id); if (!u) uno.set(a.card_id, d); else if (u !== d) dos.set(a.card_id, t); }
  // Lo aprendido antes de lo que guarda el registro (se limita a los últimos intentos).
  const antes = S.log.length < 1500 ? 0 : Object.values(S.rev).filter(r => r.stability_days >= 3 && r.reps > 1 && !uno.has(r.card_id)).length;
  return memo = { log: S.log, rev: S.rev, dos, dias, pri, antes, total: dos.size + antes, sem: n => { const b = mas(hoyMs(), -7 * n), a = mas(b, -7); let k = 0; dos.forEach(t => { if (t > a + DIA / 2 && t <= b + DIA / 2) k++; }); return k; } };
}
// Escalones de cada hito: [clave, nombre, emoji, valor, escalones, unidad]
const ESC = { p: [5, 10, 25, 50, 100, 200, 350, 500, 750, 1000, 1500, 2000], e: [1, 5, 15, 30, 60, 120, 250], c: [1, 3, 6, 10, 17], t: [1, 5, 10, 25, 50, 100], d: [2, 5, 10, 20, 40, 75, 120, 200, 365], i: [5, 15, 30, 60, 90], l: [1, 3, 7, 15, 30, 45], r: [1, 3, 7, 14, 25, 40] };
export function hitos() {
  const a = avance(), dist = p => new Set(S.log.filter(x => x.card_id.startsWith(p) && x.correct).map(x => x.card_id)).size;
  return [['p', 'Palabras y estructuras aprendidas', '🧠', a.total], ['e', 'Errores superados', '💪', errores().ok.length], ['c', 'Conversaciones distintas', '💬', dist('c:')], ['l', 'Lecturas terminadas', '📚', dist('b:')], ['t', 'Textos escritos', '✍️', S.textos.length], ['d', 'Días practicados', '📅', a.dias.size], ['i', 'Verbos irregulares aprendidos', '🔀', [...a.dos.keys()].filter(k => k[0] === 'i').length], ['r', 'Retos del día', '🎲', S.pref.retos || 0]]
    .map(([k, t, e, v]) => { const L = ESC[k], n = L.filter(x => x <= v).length; return { k, t, e, v, n, de: L[n - 1] || 0, a: L[n] || L[L.length - 1], fin: n === L.length }; });
}
// Hitos alcanzados desde la última vez que se celebraron. La primera vez toma nota sin celebrar.
export function nuevosHitos() {
  const H = hitos(), v = S.pref.hitos, ahora = Object.fromEntries(H.map(h => [h.k, h.n])), nue = v ? H.filter(h => h.n > (v[h.k] || 0)) : S.log.length < 60 ? H.filter(h => h.n) : [];
  if (!v || H.some(h => (v[h.k] || 0) < h.n)) A.savePref({ hitos: Object.fromEntries(H.map(h => [h.k, Math.max(h.n, v?.[h.k] || 0)])) }); return nue;
}
export const Logrados = ({ L }) => L.length > 0 && html`<div class="logrados" role="status"><b>${adulto() ? L.length > 1 ? 'Nuevos hitos' : 'Nuevo hito' : '🏆 ¡Premio nuevo!'}</b>${L.map(h => html`<p key=${h.k}>${emo(h.e)}${h.t}: <b>${num(h.de)}</b></p>`)}</div>`;
// La mascota crece con lo aprendido (aspecto infantil).
const CRIA = [[0, '🥚', 'Aprende 5 y el huevo se abre'], [5, '🐣', 'Acaba de nacer'], [25, '🐥', 'Ya anda solo'], [100, '🦜', 'Ya habla'], [350, '🦉', 'Es muy sabio'], [1000, '🦅', 'Vuela altísimo'], [2000, '🐉', 'Es una leyenda']];
const cria = n => CRIA.filter(c => c[0] <= n).pop();
export function Resumen() {
  const a = avance(), h = hitos()[0], s = a.sem(0); if (!S.log.length) return null;
  return html`<button class="nota ancho resumen" onClick=${() => ir('progreso')}>${!adulto() && html`<i aria-hidden="true">${cria(a.total)[1]}</i>`}<span><b>${num(a.total)} ${a.total === 1 ? 'aprendida' : 'aprendidas'}${s ? `, ${s} esta semana` : ''}</b><small>${h.fin ? 'Has llegado al último hito' : `Te ${h.a - h.v === 1 ? 'falta 1' : 'faltan ' + (h.a - h.v)} para ${num(h.a)}`}</small><${Barra} v=${h.v - h.de} de=${h.a - h.de}/></span></button>`;
}
function Curva({ a }) {
  // Pocos días de historia: por días. Después, por semanas.
  const edad = Math.ceil((Date.now() - a.pri) / DIA), dia = edad < 21, paso = dia ? 1 : 7, n = dia ? Math.max(7, Math.min(21, edad + 1)) : Math.min(26, Math.max(6, Math.ceil(edad / 7) + 1)), T = [...a.dos.values()];
  const P = Array.from({ length: n }, (_, i) => { const f = mas(hoyMs(), -paso * (n - 1 - i)), lim = f + DIA / 2; return { f, v: a.antes + T.filter(t => t <= lim).length }; }), [el, setEl] = useState(null), max = Math.max(5, P[n - 1].v), W = 320, H = 132, x = i => 4 + i * (W - 12) / (n - 1), y = v => H - 4 - v / max * (H - 18);
  const ln = P.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1)).join(''), q = P[el ?? n - 1], fe = f => new Date(f).toLocaleDateString('es', { day: 'numeric', month: 'short' }), toca = e => { const r = e.currentTarget.getBoundingClientRect(); setEl(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width * W - 4) / (W - 12) * (n - 1))))); };
  return html`<figure class="curva"><figcaption><b>${num(q.v)}</b> <span>${el == null || el === n - 1 ? 'hoy' : 'el ' + fe(q.f)}</span></figcaption>
    <svg viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${`Aprendidas: de ${P[0].v} el ${fe(P[0].f)} a ${P[n - 1].v} hoy`} onPointerMove=${toca} onPointerDown=${toca} onPointerLeave=${() => setEl(null)}><line class="base" x1="0" x2=${W} y1=${H - 4} y2=${H - 4}/><path class="area" d=${ln + `L${x(n - 1)} ${H - 4}L${x(0)} ${H - 4}Z`}/><path class="trazo" d=${ln}/>${el != null && html`<line class="guia" x1=${x(el)} x2=${x(el)} y1="4" y2=${H - 4}/>`}<circle cx=${x(el ?? n - 1)} cy=${y(q.v)} r="5"/></svg>
    <div class="ejes"><small>${fe(P[0].f)}</small><small>hoy</small></div></figure>`;
}
function Calendario({ a }) {
  const lunes = (new Date().getDay() + 6) % 7, n = 12 * 7 + lunes + 1, [el, setEl] = useState(''), L = Array.from({ length: n }, (_, i) => { const f = mas(hoyMs(), i - n + 1), v = a.dias.get(diaDe(f)) || 0; return { f, v, g: !v ? 0 : v < 10 ? 1 : v < 25 ? 2 : v < 50 ? 3 : 4 }; }), act = L.filter(d => d.v).length;
  const di = d => `${new Date(d.f).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}: ${d.v ? d.v + (d.v === 1 ? ' respuesta' : ' respuestas') : 'descanso'}`;
  return html`<section><h2>Tus días</h2><p>${act} ${act === 1 ? 'día practicado' : 'días practicados'} en las últimas 13 semanas.</p><div class="dias" role="img" aria-label=${`Calendario: ${act} días con práctica`}>${L.map((d, i) => html`<i key=${i} class=${'g' + d.g} title=${di(d)} onClick=${() => setEl(di(d))}></i>`)}</div><p class="gris" role="status">${el || 'Más oscuro, más práctica. Toca un día para verlo.'}</p></section>`;
}
const URL_APP = () => location.origin + location.pathname + '#nuevo';
export async function invita(txt) { const url = URL_APP(); try { if (navigator.share) return await navigator.share({ title: 'Inglés a fondo', text: txt, url }); await navigator.clipboard.writeText(txt + ' ' + url); avisar('Enlace copiado: pégaselo a quien quieras'); } catch (e) { if (e.name !== 'AbortError') avisar('Comparte este enlace: ' + url); } }
export function Evolucion() {
  const a = avance(), H = useMemo(hitos, [S.log, S.rev, S.textos, S.pref.retos]), h = H[0], s0 = a.sem(0), s1 = a.sem(1), ok = useMemo(() => errores().ok, [S.log, S.rev]), ad = adulto(), c = cria(a.total), sig = CRIA.find(x => x[0] > a.total);
  const mitad = ini => { const L = S.log.filter(x => { const d = (Date.now() - Date.parse(x.created_at)) / DIA; return /^[vtifpjxr]:/.test(x.card_id) && (ini ? d > 14 && d <= 60 : d <= 7); }); return L.length < 20 ? null : Math.round(L.filter(x => x.correct).length / L.length * 100); }, p0 = mitad(0), p1 = mitad(1);
  const niv = S.perfil.current_level_num - 1, delNivel = useMemo(() => ids.todas().filter(i => ficha(i).lv === NIV[niv]), [niv]), sabe = delNivel.filter(i => a.dos.has(i) || S.rev[i]?.known).length;
  const ant = ok.filter(x => x.user_input && x.expected && x.user_input !== '…' && x.user_input.length < 70 && !/^[vh]/.test(x.mode)).slice(0, 4);
  if (!S.log.length) return html`<section class="evo">${!ad && html`<i class="cria" aria-hidden="true">🥚</i>`}<h2>Aquí verás crecer tu inglés</h2><p>Cada palabra que aciertes en dos días distintos cuenta como aprendida. Empieza con unas pocas y mañana verás la primera subida.</p><button class="negro ancho" onClick=${() => ir('feed')}>Empezar</button></section>`;
  return html`<section class="evo">${!ad && html`<i class="cria" aria-hidden="true">${c[1]}</i><p><b>${c[2]}</b>${sig && html`. Con ${num(sig[0])} aprendidas cambia.`}</p>`}<h2>Aprendidas</h2><${Curva} a=${a}/>
      <p>${s0 ? html`<b>${s0} más esta semana.</b> ${s1 ? s0 > s1 ? `Has superado la anterior (${s1}).` : `La anterior fueron ${s1}${s0 === s1 ? ': igualada.' : `: a ${s1 - s0 + 1} de superarla.`}` : ''}` : a.total ? 'Repasa lo de otros días: al acertarlo por segunda vez, sube.' : 'Cuentan al acertarlas en dos días distintos. Vuelve mañana y verás la primera subida.'}</p>
      ${p0 != null && p1 != null && html`<p>Aciertas el <b>${p0} %</b>${p0 > p1 ? `; antes, el ${p1} %.` : ` esta semana (media anterior: ${p1} %).`}</p>`}</section>
    <section><h2>Lo siguiente</h2><div class="hitos">${H.map(q => html`<div key=${q.k} class=${q.n ? '' : 'cero'}>${!ad && html`<i aria-hidden="true">${q.e}</i>`}<b>${q.t}</b><small>${q.fin ? num(q.v) + ', completado' : `${num(q.v)} de ${num(q.a)}`}</small><${Barra} v=${q.fin ? 1 : q.v - q.de} de=${q.fin ? 1 : q.a - q.de}/></div>`)}</div></section>
    <section><h2>Camino a ${NIV[niv + 1] || 'dominar el C2'}</h2><p>Ya sabes ${num(sabe)} de las ${num(delNivel.length)} tarjetas de ${NIV[niv]}.</p><${Barra} v=${sabe} de=${delNivel.length}/><button class="blanco" onClick=${() => ir('prueba')}>Comprobar si ya he subido</button></section>
    ${ant.length > 0 && html`<section><h2>Antes fallabas, ahora te sale</h2><div class="lista">${ant.map(x => html`<div class="par" key=${x.card_id}><p class="partes" lang="en"><del>${x.user_input}</del></p><p lang="en"><b>${x.expected}</b></p></div>`)}</div></section>`}
    <${Calendario} a=${a}/>
    <button class="blanco ancho" onClick=${() => invita(a.total > 4 ? `Llevo ${num(a.total)} palabras y estructuras de inglés aprendidas con esta app. Pruébala:` : 'Estoy aprendiendo inglés con esta app. Pruébala:')}>Compartir con un amigo</button>`;
}
