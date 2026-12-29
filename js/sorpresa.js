// Lo que cambia cada día: un reto distinto, una serie por episodios y curiosidades que se van coleccionando.
import { html, useState, Ico, Voz, Cab, ir, practicar, dominar, ve } from './ui.js';
import { S, A, adulto, emo } from './almacen.js';
import { D, ids, ficha, NIV, baraja, sesion, vencidas } from './datos.js';
import { diaDe, DIA } from './srs.js';
import { prueba } from './reglas.js';
import { Historia, nuevas } from './feed.js';
import { tono, puedeEscuchar } from './voz.js';
import { fijando } from './domina.js';
import { deHoy, est } from './camino.js';
import { tiempo } from './tiempos.js';
import { aMedias, propuesta } from './leer.js';
export const nDia = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / DIA);
const con = (L, ...M) => L.map((id, i) => ({ id, o: { modo: M[i % M.length] } })), nl = l => NIV.indexOf(l), niv = () => S.perfil.current_level_num - 1;
const mias = n => { const v = baraja(Object.keys(S.rev).filter(i => i[0] === 'v' && S.rev[i].reps && !S.rev[i].known && ficha(i))); return [...v, ...nuevas('').filter(i => !v.includes(i))].slice(0, n); }, cerca = L => { const c = L.filter(i => nl(ficha(i).lv) <= niv() + 1); return sesion(c.length > 5 ? c : L, S.rev, 8); };
const tema = () => D.temas[nDia() * 7 % D.temas.length];
// Ocho formatos: no se repite ninguno en ocho días. El cuarto y el octavo son contenido, no mecánica.
const RETOS = [
  ['Caza el calco', '🕵️', 'Frases que suenan bien en español y mal en inglés', () => con(cerca(ids.f().filter(i => ficha(i).u.trap)), 'caza')],
  ['Relámpago', '⚡', '15 palabras: ¿verdadero o falso?', () => con(mias(15), 'verdad')],
  ['Viaje en el tiempo', '⏳', '8 situaciones: elige cuándo pasa', () => cerca(ids.x()).map(id => ({ id, o: { modo: 'elige' } }))],
  [() => 'Tema sorpresa: ' + tema().n.toLowerCase(), '🎁', 'Ocho palabras de un tema al azar', () => con(baraja(nuevas(tema().id)).slice(0, 8).concat(baraja(ids.v(tema().id))).filter((x, i, L) => L.indexOf(x) === i).slice(0, 8), 'elige', 'letras', 'eligeES', 'escribe')],
  ['Rompecabezas', '🧩', 'Ordena las palabras de 8 frases', () => con([...sesion(ids.t('', NIV[niv()]), S.rev, 4), ...cerca(ids.f()).slice(0, 4)], 'ordena')],
  ['Trío de verbos', '🔀', 'Go, went, gone: apréndelos por pasos', () => cerca(ids.i())],
  ['Solo de oído', '👂', '10 palabras sin verlas escritas', () => con(mias(10), 'oye'), puedeEscuchar],
  ['Inglés de la calle', '🛹', 'Lo que oyes en series y chats', () => cerca(ids.j())]
];
export const reto = (d = nDia()) => { const r = RETOS[d * 3 % 8]; return r[4] && !r[4]() ? RETOS[1] : r; };
const hechoHoy = () => S.pref.reto === diaDe(Date.now());
function gana() { if (hechoHoy()) return; const n = (S.pref.retos || 0) + 1; A.savePref({ reto: diaDe(Date.now()), retos: n }); A.puntos(25); tono(2); return D.datos[(n - 1) % D.datos.length]; }
export const Hallazgo = ({ d }) => d ? html`<div class="nota hallazgo"><small>${adulto() ? 'Curiosidad nueva para tu colección' : '🎁 ¡Curiosidad nueva!'}</small><p>${d.t}</p><${Voz} t=${d.en} txt=${d.en}/></div>` : null;
export function Hoy() {
  const [t, e, s, f] = reto(), ok = hechoHoy(), n = S.pref.serie?.n || 0, leido = S.pref.serie?.d === diaDe(Date.now()), ep = D.serie[n], fuera = S.perfil.last_active_date ? nDia() - nDia(Date.parse(S.perfil.last_active_date + 'T12:00')) : 0, man = reto(nDia() + 1), tt = x => typeof x === 'function' ? x() : x;
  const fj = fijando().filter(x => x.toca), tv = deHoy(), med = aMedias(), lec = med?.l || propuesta();
  const corto = () => practicar(prueba(5).length > 2 ? prueba(5) : (vencidas(S.rev).length ? vencidas(S.rev) : nuevas('')).slice(0, 5), 'Cinco y ya está');
  return html`${fuera > 3 && html`<button class="nota ancho prueba-ya" onClick=${corto}><b>Qué bien verte</b><p>Lo aprendido sigue aquí. Para volver, cinco preguntas y ya está.</p></button>`}
    <section class="plan"><h2>Hoy, distinto</h2><div class="lista"><button onClick=${() => practicar(f(), tt(t), ok ? undefined : { fin: gana, reto: true })}>${!adulto() && html`<i class="emo" aria-hidden="true">${e}</i>`}<span><b>${tt(t)}</b><small>${ok ? 'Superado. Mañana: ' + (typeof man[0] === 'function' ? 'tema sorpresa' : man[0].toLowerCase()) : s}</small></span>${ok ? html`<small>Hecho</small>` : html`<${Ico} n="sigue"/>`}</button>
      <button onClick=${() => ir('serie' + (leido || !ep ? '' : '-' + n))}>${!adulto() && html`<i class="emo" aria-hidden="true">🗝️</i>`}<span><b>${leido || !ep ? 'La llave número siete' : `Episodio ${n + 1}: ${ep.t}`}</b><small>${!ep ? 'Serie completa. Vuelve a leerla cuando quieras' : leido ? 'Mañana, el siguiente episodio' : n ? 'La historia sigue' : 'Una serie de misterio, un episodio al día'}</small></span><${Ico} n="sigue"/></button>
      ${tv && html`<button onClick=${() => ir('camino-' + tv)}>${!adulto() && html`<i class="emo" aria-hidden="true">⏳</i>`}<span><b>Tu tiempo verbal: ${tiempo(tv).n.toLowerCase()}</b><small>${est(tv)?.r ? 'Toca recordarlo: 4 minutos' : 'Uno solo, en 4 minutos'}</small></span><${Ico} n="sigue"/></button>`}
      ${fj.length > 0 && html`<button onClick=${() => fj.length === 1 ? dominar(fj[0].id) : ir('fijar')}>${!adulto() && html`<i class="emo" aria-hidden="true">📌</i>`}<span><b>${fj.length === 1 ? html`Fijar: <span class="dentro" lang="en">${ficha(fj[0].id).t}</span>` : `Fijar ${fj.length} palabras`}</b><small>${fj.length === 1 ? 'Toca hoy: dos minutos' : 'Tocan hoy: dos minutos cada una'}</small></span><${Ico} n="sigue"/></button>`}
      ${lec && html`<button onClick=${() => ir('leer-' + lec.id)}>${!adulto() && html`<i class="emo" aria-hidden="true">📚</i>`}<span><b>${med ? 'Seguir leyendo' : 'Leer en voz alta'}: ${lec.t}</b><small>${med ? `Vas por la frase ${med.n + 1} de ${lec.f.length}` : ve() ? lec.tes : lec.f.length + ' frases'}</small></span><${Ico} n="sigue"/></button>`}</div></section>`;
}
export function Serie({ id }) {
  const n = S.pref.serie?.n || 0, leido = S.pref.serie?.d === diaDe(Date.now()), abre = i => i < n || (i === n && !leido), h = id !== '' && abre(+id) || (id !== '' && +id < n) ? D.serie[id] : null, [fin, setFin] = useState(false);
  if (h) return html`<${Cab} t=${`Episodio ${+id + 1}`} atras="serie" clase="m-historias"/><${Historia} key=${id} h=${h} fin=${ok => { setFin(true); if (+id === n) { A.savePref({ serie: { n: n + 1, d: diaDe(Date.now()) } }); A.puntos(ok ? 20 : 10); } }}/>${fin && html`<p class="gris">${+id + 1 === D.serie.length ? 'Fin de la serie.' : +id + 1 >= n ? 'Continúa mañana: ' + D.serie[+id + 1].t : ''}</p><button class="blanco" onClick=${() => ir('inicio')}>Volver al inicio</button>`}`;
  return html`<${Cab} t="La llave número siete" sub="Una serie de misterio. Un episodio nuevo cada día que entres; si faltas, te espera." atras="historias" clase="m-historias"/><div class="lista">${D.serie.map((x, i) => html`<button key=${i} disabled=${!abre(i)} onClick=${() => ir('serie-' + i)}>${!adulto() && html`<i class="emo" aria-hidden="true">${abre(i) ? x.e : '🔒'}</i>`}<span><b lang="en">${i + 1}. ${abre(i) ? x.t : '…'}</b><small>${i < n ? 'Leído' : i === n ? leido ? 'Mañana' : 'Listo para leer' : ''}</small></span><small>${x.lv}</small></button>`)}</div>`;
}
export function Coleccion() {
  const n = Math.min(S.pref.retos || 0, D.datos.length); return html`<section><h2>${emo('🎁')}Tu colección de curiosidades</h2><p>${n} de ${D.datos.length}. Ganas una con cada reto del día.</p>${n > 0 && html`<details class="nota"><summary>Verlas</summary>${D.datos.slice(0, n).map(d => html`<div class="par" key=${d.en}><p>${d.t}</p></div>`)}</details>`}</section>`;
}
