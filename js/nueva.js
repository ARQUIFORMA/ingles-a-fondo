// Nadie se queda en una versión antigua: compara la V cargada con la publicada y, si difieren, pide actualizar. No interrumpe un ejercicio a medias.
import { html, useState, useEffect, useRef } from './ui.js';
import { V } from './version.js';
import { A } from './almacen.js';
import { sube, cuenta } from './nube.js';
const OCUPADO = /^#(practica|dominar|deletrear|escribir|prueba|reloj|reportar|charlas-.+)/, MARCA = 'ingles.actualizando';
async function publicada() { try { const r = await fetch('js/version.js?v=' + Date.now(), { cache: 'no-store' }); return r.ok ? /V = '([^']+)'/.exec(await r.text())?.[1] : null; } catch (e) { return null; } }
export function Nueva() {
  const [n, setN] = useState(''), [h, setH] = useState(location.hash), [esp, setEsp] = useState(false), [pausa, setP] = useState(false), d = useRef(), ult = useRef(0);
  useEffect(() => {
    const mira = async () => { if (document.hidden || Date.now() - ult.current < 6e4) return; ult.current = Date.now(); const v = await publicada(); if (v) setN(v !== V ? v : ''); if (v === V) try { sessionStorage.removeItem(MARCA); } catch (e) { } }, r = () => setH(location.hash);
    mira(); const t = setInterval(mira, 6e5); document.addEventListener('visibilitychange', mira); addEventListener('online', mira); addEventListener('hashchange', r); return () => { clearInterval(t); document.removeEventListener('visibilitychange', mira); removeEventListener('online', mira); removeEventListener('hashchange', r); };
  }, []);
  const ver = !!n && !pausa && !OCUPADO.test(h); useEffect(() => { const x = d.current; if (ver && !x.open) x.showModal(); if (!ver && x.open) x.close(); }, [ver]);
  // Si se acaba de actualizar y sigue saliendo la antigua, la red aún no la ha repartido: se deja seguir un rato en vez de bloquear.
  let ya = false; try { ya = sessionStorage.getItem(MARCA) === n && !!n; } catch (e) { }
  const va = async () => {
    setEsp(true); try { sessionStorage.setItem(MARCA, n); } catch (e) { }
    if (cuenta() && A.sucio()) await Promise.race([sube().catch(() => { }), new Promise(f => setTimeout(f, 12e3))]); // lo que no suba queda guardado aquí
    try { const g = await navigator.serviceWorker?.getRegistration(); await Promise.race([g?.update(), new Promise(f => setTimeout(f, 3e3))]); } catch (e) { }
    try { const L = performance.getEntriesByType('resource').map(r => r.name).filter(u => u.startsWith(new URL('.', location.href).href) && /\.(js|css)(\?|$)/.test(u) && !u.includes('?v=')); await Promise.race([Promise.all(L.map(u => fetch(u, { cache: 'reload' }))), new Promise(f => setTimeout(f, 8e3))]); } catch (e) { }
    location.reload();
  };
  return html`<dialog ref=${d} class="nueva" aria-labelledby="nv-t" onCancel=${e => e.preventDefault()} onClose=${() => ver && d.current?.showModal()}><div class="hoja"><h2 id="nv-t">Hay una versión nueva</h2><p>${ya ? 'Aún se está repartiendo. Prueba otra vez en un par de minutos.' : 'Actualiza para seguir. Tu progreso se guarda antes.'}</p><button class="negro ancho" disabled=${esp} onClick=${va}>${esp ? 'Actualizando…' : 'Actualizar'}</button>${ya && html`<button class="plano" onClick=${() => { setP(true); setTimeout(() => setP(false), 6e5); }}>Seguir mientras tanto</button>`}</div></dialog>`;
}
