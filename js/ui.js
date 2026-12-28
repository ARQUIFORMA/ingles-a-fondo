// Piezas reutilizables: desplegable, hoja inferior, iconos y navegación.
import { html, useState, useEffect, useRef } from './lib.js';
import { suscribe } from './almacen.js';
import { decir } from './voz.js';
export { html, useState, useEffect, useRef };
export const useDatos = () => { const [, s] = useState(0); useEffect(() => suscribe(() => s(n => n + 1)), []); };
export const ir = h => { location.hash = h; };
const P = {
  casa: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', libro: 'M5 4h10a4 4 0 0 1 4 4v12H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', barras: 'M5 20v-7M12 20V5M19 20v-11', rueda: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  voz: 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11', atras: 'M15 5l-7 7 7 7', baja: 'M6 9l6 6 6-6', x: 'M6 6l12 12M18 6 6 18', ok: 'M5 13l4 4L19 7', mas: 'M12 5v14M5 12h14', lupa: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5'
};
export const Ico = ({ n }) => html`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d=${P[n]}/></svg>`;
export const Voz = ({ t, clase = '', txt = '' }) => html`<button type="button" class=${'voz ' + clase} aria-label=${'Escuchar ' + t} onClick=${e => { e.stopPropagation(); decir(t); }}><${Ico} n="voz"/>${txt}</button>`;
export function Hoja({ abierta, cerrar, titulo, children }) {
  const r = useRef();
  useEffect(() => { const d = r.current; if (abierta && !d.open) d.showModal(); if (!abierta && d.open) d.close(); }, [abierta]);
  return html`<dialog ref=${r} onClose=${cerrar} onClick=${e => e.target === r.current && cerrar()} aria-label=${titulo}>${abierta && html`<div class="hoja"><header><h2>${titulo}</h2><button class="redondo" aria-label="Cerrar" onClick=${cerrar}><${Ico} n="x"/></button></header>${children}</div>`}</dialog>`;
}
// Desplegable propio: ops = [[valor, texto, detalle?]]
export function Elige({ id, etiqueta, valor, ops, cambia }) {
  const [ab, setAb] = useState(false), [q, setQ] = useState(''), act = ops.find(o => o[0] === valor) || ops[0], cierra = () => { setAb(false); setQ(''); };
  const vis = q ? ops.filter(o => o[1].toLowerCase().includes(q.toLowerCase())) : ops;
  return html`<div class="elige"><button type="button" id=${id} class="caja" aria-haspopup="dialog" onClick=${() => setAb(true)}><span><small>${etiqueta}</small><b>${act[1]}</b></span><${Ico} n="baja"/></button>
    <${Hoja} abierta=${ab} cerrar=${cierra} titulo=${etiqueta}>
      ${ops.length > 14 && html`<input type="text" id=${id + '-q'} aria-label="Buscar opción" placeholder="Buscar" value=${q} onInput=${e => setQ(e.target.value)}/>`}
      <div class="ops">${vis.map(o => html`<button type="button" key=${o[0]} aria-pressed=${o[0] === valor} onClick=${() => { cambia(o[0]); cierra(); }}><span>${o[1]}${o[2] && html`<small>${o[2]}</small>`}</span>${o[0] === valor && html`<${Ico} n="ok"/>`}</button>`)}</div><//></div>`;
}
export const Seg = ({ ops, valor, cambia, etiqueta }) => html`<div class="seg" role="group" aria-label=${etiqueta}>${ops.map(([v, t]) => html`<button type="button" key=${v} aria-pressed=${v === valor} onClick=${() => cambia(v)}>${t}</button>`)}</div>`;
export const Cab = ({ t, sub, atras, clase = '', children }) => html`<header class=${'cab ' + clase}>${atras && html`<button class="redondo" aria-label="Volver" onClick=${() => ir(atras)}><${Ico} n="atras"/></button>`}<h1>${t}</h1>${sub && html`<p>${sub}</p>`}${children}</header>`;
export const Barra = ({ v, de }) => html`<div class="barra"><i style=${{ width: (de ? v / de * 100 : 0) + '%' }}></i></div>`;
let _aviso; export const conAviso = f => { _aviso = f; }; export const avisar = t => _aviso(t);
let _prac; export const conPractica = f => { _prac = f; }; export const practicar = (ids, titulo) => ids.length ? _prac(ids, titulo) : avisar('No hay tarjetas con ese filtro.');
