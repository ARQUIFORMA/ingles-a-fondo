// Arranque y rutas (por #hash).
import { html, render } from './lib.js';
import { useState, useEffect, useDatos, Ico, ir, conAviso, conPractica } from './ui.js';
import { S, A } from './almacen.js';
import { cargar } from './datos.js';
import { enVoz, callar } from './voz.js';
import { Entrada, Inicio, Vocabulario, Tema, Tiempos, Tiempo, Irregulares, Frases, Escucha } from './pantallas.js';
import { Diccionario, Listas, Lista } from './diccionario.js';
import { Progreso, Ajustes } from './progreso.js';
import { Practica } from './practica.js';
const R = { inicio: Inicio, vocabulario: Vocabulario, tema: Tema, tiempos: Tiempos, tiempo: Tiempo, irregulares: Irregulares, frases: Frases, escucha: Escucha, dicc: Diccionario, listas: Listas, lista: Lista, progreso: Progreso, ajustes: Ajustes };
const NAV = [['inicio', 'Inicio', 'casa'], ['dicc', 'Diccionario', 'libro'], ['progreso', 'Progreso', 'barras'], ['ajustes', 'Ajustes', 'rueda']];
const ruta = () => { const [a, ...b] = decodeURIComponent(location.hash.slice(1)).split('-'); return [a, b.join('-')]; };
function App() {
  useDatos(); const [[r, id], setR] = useState(ruta), [av, setAv] = useState(''), [pr, setPr] = useState(null), [pal, setPal] = useState(null);
  useEffect(() => {
    const f = () => { callar(); const x = ruta(); setR(x); if (x[0] !== 'practica') setPr(null); document.querySelector('.pagina')?.scrollTo(0, 0); }; addEventListener('hashchange', f);
    conAviso(t => { setAv(t); clearTimeout(conAviso.t); conAviso.t = setTimeout(() => setAv(''), 4000); }); conPractica((l, t) => { setPr({ l, t, de: location.hash.slice(1) || 'inicio' }); ir('practica'); }); const q = enVoz(setPal);
    if (S.sinDisco) setAv('Este navegador no deja guardar datos: exporta una copia antes de cerrar.'); return () => { removeEventListener('hashchange', f); q(); };
  }, []);
  if (!S.dentro) return html`<${Entrada}/>`;
  const P = R[r] || Inicio, raiz = ['dicc', 'progreso', 'ajustes'].includes(r) ? r : r === 'listas' || r === 'lista' ? 'dicc' : 'inicio';
  return html`${r === 'practica' && pr ? html`<${Practica} lista=${pr.l} titulo=${pr.t} salir=${() => ir(pr.de)}/>` : html`<main class="pagina"><div class="ancho-max" key=${r + id}><${P} id=${id}/></div></main>
    <nav aria-label="Secciones">${NAV.map(([h, t, i]) => html`<button key=${h} aria-current=${raiz === h ? 'page' : undefined} onClick=${() => ir(h)}><${Ico} n=${i}/>${t}</button>`)}</nav>`}
    ${pal && html`<div class="pal" lang="en" aria-hidden="true">${pal}</div>`}${av && html`<div class="tostada" role="status">${av}</div>`}`;
}
cargar().then(() => A.loadAll()).then(() => { const a = document.getElementById('app'); a.textContent = ''; render(html`<${App}/>`, a); })
  .catch(() => { document.getElementById('app').innerHTML = '<p class="carga">No se pudo cargar el contenido. Revisa la conexión y <a href="">vuelve a intentarlo</a>.</p>'; });
if ('serviceWorker' in navigator && /github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register('sw.js');
