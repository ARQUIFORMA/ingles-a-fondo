// Piezas reutilizables: desplegable, hoja inferior, iconos y navegación.
import { html, useState, useEffect, useRef, useMemo } from './lib.js';
import { suscribe, S, A, adulto } from './almacen.js';
import { decir, callar } from './voz.js';
export { html, useState, useEffect, useRef, useMemo };
export const useDatos = () => { const [, s] = useState(0); useEffect(() => suscribe(() => s(n => n + 1)), []); };
export const ir = h => { location.hash = h; };
const P = {
  sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19', luna: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5', bandera: 'M5 21V4h13l-3 4.5 3 4.5H5',
  casa: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', libro: 'M5 4h10a4 4 0 0 1 4 4v12H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', barras: 'M5 20v-7M12 20V5M19 20v-11', rueda: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  sigue: 'M9 5l7 7-7 7', errores: 'M12 4 3 19h18zM12 10v4M12 16.5v.2', feed: 'M7 4h10v16H7zM3 7v10M21 7v10', mudo: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4', marca: 'M7 4h10v16l-5-4-5 4z', mic: 'M12 4a2.5 2.5 0 0 0-2.5 2.5v5a2.5 2.5 0 0 0 5 0v-5A2.5 2.5 0 0 0 12 4zM6 11.5a6 6 0 0 0 12 0M12 17.5V21', sabe: 'M3 13l4 4 8-9M12 16l1 1 8-9',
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
let _aviso; export const conAviso = f => { _aviso = f; }; export const avisar = (t, accion) => _aviso(t, accion);
let _prac; export const conPractica = f => { _prac = f; }; export const practicar = (ids, titulo, o) => ids.length ? _prac(ids, titulo, o) : avisar('No hay tarjetas con ese filtro.');
export const Sonido = () => html`<button type="button" class="redondo" aria-pressed=${!S.pref.sonido} aria-label=${S.pref.sonido ? 'Quitar el sonido' : 'Activar el sonido'} onClick=${() => { callar(); A.savePref({ sonido: !S.pref.sonido }); avisar(S.pref.sonido ? 'Sonido activado' : 'Sonido quitado: verás las palabras a ritmo de voz'); }}><${Ico} n=${S.pref.sonido ? 'voz' : 'mudo'}/></button>`;
export const Tema = () => { const o = document.documentElement.dataset.theme === 'dark'; return html`<button type="button" class="redondo" aria-label=${o ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} onClick=${() => A.ponTema(o ? 'light' : 'dark')}><${Ico} n=${o ? 'sol' : 'luna'}/></button>`; };
export const Interruptor = ({ id, t, sub, on, cambia }) => html`<label class="inter" for=${id}><span>${t}${sub && html`<small>${sub}</small>`}</span><input id=${id} type="checkbox" role="switch" checked=${on} onChange=${e => cambia(e.target.checked)}/></label>`;
export function Foto({ p, clase = 'img', mini }) { // foto ligera; si no hay o no carga, el emoji o la inicial
  const [mal, setM] = useState(false); if (p.foto && !mal && S.pref.foto) return html`<img class=${'foto ' + clase} src=${p.foto} alt="" width="256" height="256" loading="lazy" decoding="async" onError=${() => setM(true)}/>`;
  return p.em && !adulto() ? html`<span class=${clase} aria-hidden="true">${p.em}</span>` : mini ? html`<span class=${clase} aria-hidden="true">${p.w[0].toUpperCase()}</span>` : null;
}
export const Avatar = ({ p }) => adulto() ? html`<i class="inicial" aria-hidden="true">${(p.display_name || 'A')[0].toUpperCase()}</i>` : html`<i aria-hidden="true">${p.emoji}</i>`;

// Traducción que se abre solo si se quiere.
export const ve = () => !!S.pref.verTrad; // ¿traducción siempre a la vista? Por defecto, no
export const Trad = ({ children, t = 'Ver traducción', abierta = ve(), cambia }) => html`<details class="trad" open=${abierta} onToggle=${e => cambia?.(e.target.open)}><summary>${t}</summary>${children}</details>`;
// Practicar una sola palabra hasta fijarla, y volver a donde se estaba.
let _de = ''; export const dominar = id => { const h = location.hash.slice(1); if (!/^(dominar|practica)/.test(h)) _de = h; ir('dominar-' + encodeURIComponent(id)); }; export const volver = () => ir(_de || 'fijar');
