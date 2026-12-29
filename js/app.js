// Arranque y rutas (por #hash).
import { html, render } from './lib.js';
import { useState, useEffect, useDatos, Ico, ir, conAviso, conPractica } from './ui.js';
import { S, A, adulto } from './almacen.js';
import { cargar } from './datos.js';
import { enVoz, callar } from './voz.js';
import { Feed } from './feed.js';
import { Tarjetas, Contrarreloj, Historias, Calle, Errores } from './juegos.js';
import { Escribir, Hablar } from './crear.js';
import { Charlas } from './charlas.js';
import { Entrada, Prueba, siembra } from './nivel.js';
import { Inicio, Vocabulario, Tema, Tiempos, Tiempo, Irregulares, Frases, Escucha } from './pantallas.js';
import { Diccionario, Listas, Lista, Sistema } from './diccionario.js';
import { Progreso, Ajustes } from './progreso.js';
import { Leer } from './leer.js';
import { Nueva } from './nueva.js';
import { Domina, Fijar } from './domina.js';
import { Camino } from './camino.js';
import { Deletreo } from './deletreo.js';
import { Reportar } from './reporte.js';
import { Serie } from './sorpresa.js';
import { inicia, hayNube, cuenta, sincroniza } from './nube.js';
import { Acceso } from './cuenta.js';
import { Practica } from './practica.js';
const R = { inicio: Inicio, vocabulario: Vocabulario, tema: Tema, tiempos: Tiempos, tiempo: Tiempo, irregulares: Irregulares, frases: Frases, escucha: Escucha, dicc: Diccionario, listas: Listas, lista: Lista, marcadas: Sistema, tarjetas: Tarjetas, reloj: Contrarreloj, historias: Historias, calle: Calle, errores: Errores, charlas: Charlas, serie: Serie, reportar: Reportar, fijar: Fijar, deletrear: Deletreo, leer: Leer, escribir: Escribir, hablar: Hablar, progreso: Progreso, ajustes: Ajustes };
const NAV = [['inicio', 'Inicio', 'casa'], ['feed', 'Para ti', 'feed'], ['dicc', 'Diccionario', 'libro'], ['errores', 'Errores', 'errores'], ['progreso', 'Progreso', 'barras']];
const ruta = () => { const [a, ...b] = decodeURIComponent(location.hash.slice(1)).split('-'); return [a, b.join('-')]; };
function App() {
  useDatos(); const [[r, id], setR] = useState(ruta), [av, setAv] = useState(''), [pr, setPr] = useState(null), [pal, setPal] = useState(null);
  useEffect(() => {
    const f = () => { callar(); const x = ruta(); setR(x); if (x[0] !== 'practica') setPr(null); document.querySelector('.pagina')?.scrollTo(0, 0); }; addEventListener('hashchange', f);
    conAviso((t, ac) => { setAv({ t, ac }); clearTimeout(conAviso.t); conAviso.t = setTimeout(() => setAv(''), ac ? 6000 : 3000); }); conPractica((l, t, o) => { setPr({ l, t, o, de: location.hash.slice(1) || 'inicio' }); ir('practica'); }); const q = enVoz(setPal);
    if (S.sinDisco) setAv({ t: 'Este navegador no deja guardar datos: exporta una copia antes de cerrar.' }); return () => { removeEventListener('hashchange', f); q(); };
  }, []);
  document.documentElement.className = adulto() ? 'adulto' : 'infantil';
  if (hayNube() && !(S.dentro === 'local' || (S.dentro && cuenta()?.id === S.uid))) return html`<${Acceso}/>`;
  if (!S.dentro) return html`<${Entrada}/>`;
  const P = R[r] || Inicio, raiz = ['dicc', 'progreso', 'errores', 'feed'].includes(r) ? r : /^(listas|lista|marcadas)$/.test(r) ? 'dicc' : 'inicio';
  if (r === 'prueba') return html`<${Prueba}/>`;
  return html`${r === 'dominar' ? html`<${Domina} key=${id} id=${id}/>` : r === 'camino' ? html`<${Camino} key=${id} id=${id}/>` : r === 'practica' && pr ? html`<${Practica} lista=${pr.l} titulo=${pr.t} o=${pr.o} salir=${() => ir(pr.de)}/>` : html`${r === 'feed' ? html`<${Feed}/>` : html`<main class="pagina"><div class="ancho-max" key=${r + id}><${P} id=${id}/></div></main>`}
    <nav aria-label="Secciones">${NAV.map(([h, t, i]) => html`<button key=${h} aria-current=${raiz === h ? 'page' : undefined} onClick=${() => ir(h)}><${Ico} n=${i}/>${t}</button>`)}</nav>`}
    ${pal && html`<div class="pal" lang="en" aria-hidden="true">${pal}</div>`}${av && html`<div class="tostada" role="status">${av.t}${av.ac && html`<button onClick=${() => { setAv(''); av.ac[1](); }}>${av.ac[0]}</button>`}</div>`}`;
}
Promise.all([cargar(), inicia()]).then(() => A.loadAll()).then(() => { if (!A.sembrado()) { if (location.hash === '#nuevo') A.vacio(); else siembra(); } const a = document.getElementById('app'); a.textContent = ''; render(html`<${App}/><${Nueva}/>`, a); sincroniza(); })
  .catch(() => { document.getElementById('app').innerHTML = '<p class="carga">No se pudo cargar el contenido. Revisa la conexión y <a href="">vuelve a intentarlo</a>.</p>'; });
if ('serviceWorker' in navigator && isSecureContext && self === top) navigator.serviceWorker.register('sw.js');
