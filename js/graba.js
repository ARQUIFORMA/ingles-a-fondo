// Oírse: graba mientras se reconoce la voz. El audio vive en memoria y se borra al seguir; solo se guarda si se pide, y no sale del dispositivo.
import { html, useState, useEffect, useRef, Ico, avisar } from './ui.js';
import { S } from './almacen.js';
import { analiza, Fluidez } from './fluidez.js';
import { decir, callar, puedeGrabar, conMicro } from './voz.js';
const K = 'ingles.v2.grabaaparte', lee = () => { try { return localStorage.getItem(K) === '1'; } catch (e) { return false; } };
let aparte = lee(), vetado = false, raro = 0, clip = null, sonando = null; const oy = new Set(), di = () => oy.forEach(f => f());
export const quiere = () => S.pref.graba !== false && puedeGrabar();
// Algunos móviles no dejan reconocer y grabar a la vez: se recuerda y se graba en un paso aparte.
export const separa = v => { aparte = v; raro = 0; vetado = false; try { v ? localStorage.setItem(K, '1') : localStorage.removeItem(K); } catch (e) { } di(); };
const calla = () => { sonando?.pause(); sonando = null; };
export function olvida() { calla(); if (clip) { URL.revokeObjectURL(clip.url); clip = null; di(); } }
addEventListener('hashchange', olvida);
async function mide(b) { try { const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, a = await new C(1, 1, 44100).decodeAudioData(await b.arrayBuffer()); return analiza(a.getChannelData(0), a.sampleRate); } catch (e) { return { nivel: null }; } }
async function toma() {
  const st = await navigator.mediaDevices.getUserMedia({ audio: true }); let R; const tr = [], suelta = () => st.getTracks().forEach(x => x.stop());
  try { R = new MediaRecorder(st); R.ondataavailable = e => e.data.size && tr.push(e.data); R.start(); } catch (e) { suelta(); throw e; }
  let p; return { suelta: () => { if (!p) { p = Promise.resolve(null); try { R.stop(); } catch (e) { } suelta(); } }, para: () => p ||= new Promise(f => { const fin = async () => { clearTimeout(z); suelta(); const b = new Blob(tr, { type: R.mimeType || tr[0]?.type || 'audio/mp4' }); f(b.size ? { blob: b, ...await mide(b) } : null); }, z = setTimeout(fin, 1500); R.onstop = fin; try { R.stop(); } catch (e) { fin(); } }) };
}
// Para el botón de hablar: null si no toca grabar o no se puede ahora; el reconocimiento sigue igual.
export async function junto() { olvida(); if (!quiere() || aparte || vetado) return null; try { return await toma(); } catch (e) { vetado = true; return null; } }
export const pon = (t, r, dicho) => { olvida(); if (r) { clip = { t, m: r, dicho, blob: r.blob, url: URL.createObjectURL(r.blob) }; di(); } };
// Tras reconocer bien: si la grabación sale muda dos veces, este aparato no puede con las dos cosas.
export async function cierra(g, t, dicho) { const r = await g?.para(); if (!r) return; if (r.nivel !== null && r.nivel < .003) { if (++raro > 1) separa(true); return; } raro = 0; pon(t, r, dicho); return r; }
// Tras fallar: ¿ha sido por grabar a la vez? Entonces se separa y se avisa para repetir.
export async function choca(g, c) { const r = await g.para(); if (/audio-capture|mudo|service-not-allowed/.test(c) || (c === 'no-speech' && r?.nivel > .03 && ++raro > 1)) { separa(true); return true; } return false; }
// Guardadas: base de datos del navegador, por usuario.
const base = () => new Promise((f, m) => { const q = indexedDB.open('ingles-voz', 1); q.onupgradeneeded = () => q.result.createObjectStore('v', { keyPath: 'id', autoIncrement: true }); q.onsuccess = () => f(q.result); q.onerror = () => m(q.error); });
const op = async (modo, h) => { const b = await base(); return new Promise((f, m) => { const T = b.transaction('v', modo), q = h(T.objectStore('v')); T.oncomplete = () => { b.close(); f(q?.result); }; T.onerror = T.onabort = () => { b.close(); m(T.error); }; }); };
const lista = async (u = S.uid) => (await op('readonly', s => s.getAll())).filter(x => x.u === u).reverse();
export async function borraVoces(u) { try { for (const x of await lista(u)) await op('readwrite', s => s.delete(x.id)); } catch (e) { } }
async function guarda(c) { try { const d = await c.blob.arrayBuffer(); await op('readwrite', s => s.add({ u: S.uid, t: c.t, ts: Date.now(), d, tipo: c.blob.type })); c.guardada = true; di(); avisar('Guardada en este dispositivo. Está en Hablar'); } catch (e) { avisar('No se ha podido guardar. Puede que falte espacio.'); } }
const toca = url => { callar(); calla(); sonando = new Audio(url); return new Promise(f => { sonando.onended = sonando.onpause = f; sonando.play().catch(() => { avisar('Este navegador no puede reproducir la grabación.'); f(); }); }); };
// Tu voz junto al modelo. Si el aparato no graba a la vez, ofrece grabarse aparte.
export function MiVoz({ t, modelo = t }) {
  const [, re] = useState(0), [g, setG] = useState(null), gr = useRef(), vivo = useRef(true); useEffect(() => { const f = () => re(n => n + 1); oy.add(f); return () => { oy.delete(f); vivo.current = false; gr.current?.suelta(); }; }, []); useEffect(() => () => { if (clip?.t === t) olvida(); }, [t]);
  const graba = async () => { if (g) { const r = await g.para(); setG(null); gr.current = null; return pon(t, r, modelo); } olvida(); callar(); try { const x = await toma(); if (!vivo.current) return x.suelta(); gr.current = x; setG(x); } catch (e) { avisar('No se ha podido usar el micrófono. Revisa el permiso en los ajustes del navegador.'); } };
  if (!quiere()) return null; const c = clip?.t === t ? clip : null, solo = aparte || !conMicro(); if (!c && !solo) return null;
  return html`<div class="mivoz" role="group" aria-label="Tu grabación">${c ? html`<div class="botones"><button type="button" class="voz" onClick=${() => toca(c.url)}><${Ico} n="voz"/>Tu voz</button>${modelo && html`<button type="button" class="voz" onClick=${async () => { calla(); await decir(modelo); if (clip === c) toca(c.url); }}>Modelo y tú</button>`}<button type="button" class="voz" disabled=${c.guardada} onClick=${() => guarda(c)}>${c.guardada ? 'Guardada' : 'Guardar'}</button></div>${!c.guardada && html`<p class="gris">Se borra al seguir si no la guardas.</p>`}${modelo && c.dicho && html`<${Fluidez} m=${c.m} t=${c.dicho}/>`}` : ''}
    ${solo && html`<button type="button" class=${'voz' + (g ? ' on' : '')} onClick=${graba}><${Ico} n="mic"/>${g ? 'Parar' : c ? 'Grabarme otra vez' : 'Grabarme y comparar'}</button>`}</div>`;
}
export function Grabaciones() {
  const [L, setL] = useState([]), [ab, setAb] = useState(false), carga = () => lista().then(setL).catch(() => { }); useEffect(() => { carga(); oy.add(carga); return () => oy.delete(carga); }, []); if (!L.length) return null;
  const oye = async x => { const u = URL.createObjectURL(new Blob([x.d], { type: x.tipo })); await toca(u); URL.revokeObjectURL(u); };
  return html`<details class="nota grabs" open=${ab} onToggle=${e => e.target.open !== ab && setAb(e.target.open)}><summary>Mis grabaciones (${L.length})</summary><p class="gris">Solo están en este dispositivo.</p>${L.map(x => html`<div class="grab" key=${x.id}><p><b lang="en">${x.t}</b> <span class="gris">${new Date(x.ts).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</span></p><div class="botones"><button class="voz" onClick=${() => oye(x)}><${Ico} n="voz"/>Tu voz</button><button class="voz" onClick=${() => { calla(); decir(x.t); }}>Modelo</button><button class="voz" onClick=${async () => { await op('readwrite', s => s.delete(x.id)); carga(); avisar('Grabación borrada', ['Deshacer', async () => { await op('readwrite', s => s.put(x)); carga(); }]); }}>Borrar</button></div></div>`)}</details>`;
}
