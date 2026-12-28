// Cuentas y progreso en Google Sheets (google/Codigo.gs). Siempre hay copia local: sin conexión se sigue y se sube después.
import { S, A, alGuardar } from './almacen.js';
import { avance } from './avance.js';
import { NIV } from './datos.js';
let api = '', cambios = 0, reloj, subiendo = null; const oyen = new Set(), avisa = () => oyen.forEach(f => f());
export const enNube = f => { oyen.add(f); return () => oyen.delete(f); };
export const hayNube = () => !!api; export const cuenta = () => A.cuenta(); export const estado = { t: '', sucio: false };
export const ERR = { credenciales: 'El usuario o la contraseña no son correctos.', usuario_existe: 'Ese usuario ya está cogido. Prueba con otro.', correo_existe: 'Ya hay una cuenta con ese correo. Entra o recupera la contraseña.', usuario: 'El usuario lleva entre 3 y 20 letras, números, puntos o guiones bajos.', correo: 'Revisa el correo: no parece completo.', bloqueo: 'Demasiados intentos seguidos. Espera 15 minutos y prueba otra vez.', codigo: 'El código no es correcto o ha caducado. Pide otro.', lleno: 'Se ha llegado al máximo de cuentas.', sesion: 'Tu sesión ha caducado. Entra otra vez: tu progreso sigue aquí.', grande: 'Tu progreso ocupa demasiado para la hoja. Expórtalo en Ajustes.', red: 'No se pudo conectar. Revisa la conexión y prueba otra vez.' };
export async function inicia() { try { api = (await (await fetch('config.json')).json()).api || ''; } catch (e) { } if (!/^https:\/\/script\.google\.com\/|^http:\/\/localhost/.test(api)) api = ''; }
async function pide(a, x = {}) {
  let r; try { const c = new AbortController(), z = setTimeout(() => c.abort(), 40000); r = await (await fetch(api, { method: 'POST', body: JSON.stringify({ a, ...x }), signal: c.signal })).json(); clearTimeout(z); } catch (e) { throw Object.assign(Error('red'), { cod: 'red' }); }
  if (r.error) throw Object.assign(Error(r.error), { cod: r.error }); return r;
}
export const texto = e => ERR[e.cod] || 'Algo ha fallado en el servidor. Prueba otra vez en un momento.';
// La contraseña no sale del dispositivo tal cual: se envía su derivada.
export async function deriva(c) { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(c), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('ingles-a-fondo/v1'), iterations: 300000 }, k, 256); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const a64 = async b => { const u = new Uint8Array(await new Response(b).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const empaca = async o => { const t = JSON.stringify(o); return self.CompressionStream ? 'g' + await a64(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))) : 'b' + await a64(new Blob([t])); };
const abre = async t => { if (!t) return null; const b = new Blob([Uint8Array.from(atob(t.slice(1)), c => c.charCodeAt(0))]); return JSON.parse(await new Response(t[0] === 'g' ? b.stream().pipeThrough(new DecompressionStream('gzip')) : b).text()); };
const resumen = () => { const a = avance(); return { nivel: NIV[S.perfil.current_level_num - 1], puntos: S.perfil.xp || 0, dias: a.dias.size, aprendidas: a.total }; };
async function dentro(r, traer) {
  const uid = r.id, d = await abre(r.datos), pend = S.usuarios.includes(uid) && A.sucio(uid); let nuevo = !d;
  if (d && !pend) A.usuario(uid, d);
  if (!d && traer) { A.usuario(uid, A.vuelca(traer)); } else if (!d && !S.usuarios.includes(uid)) A.usuario(uid, { perfil: { ...A.perfilDe(uid), placed: false } });
  A.ponCuenta({ token: r.token, id: uid, usuario: r.usuario, correo: r.correo, version: r.version }); await A.loadAll(uid); if (d && pend) A.fusiona(d);
  if (S.perfil.display_name !== r.usuario && (nuevo || !S.perfil.display_name)) A.savePerfil({ display_name: r.usuario }); if (S.perfil.profile_id !== uid) A.savePerfil({ profile_id: uid });
  A.entrar(true); if (nuevo || pend) { A.ponSucio(true); sube().catch(() => { }); } else { A.ponSucio(false); estado.t = Date.now(); } avisa(); return S.perfil.placed ? 'inicio' : 'prueba';
}
export const registro = async (correo, usuario, c, traer) => dentro(await pide('registro', { correo, usuario, clave: await deriva(c) }), traer);
export const entra = async (quien, c, traer) => dentro(await pide('entrar', { quien, clave: await deriva(c) }), traer);
export const olvido = quien => pide('olvido', { quien });
export const restablece = async (quien, codigo, c) => dentro(await pide('restablecer', { quien, codigo, nueva: await deriva(c) }));
export async function cambia(c, n) { const r = await pide('cambiar', { token: cuenta().token, clave: await deriva(c), nueva: await deriva(n) }); A.ponCuenta({ ...cuenta(), token: r.token }); }
export function sube() {
  if (subiendo) return subiendo.then(() => A.sucio() ? sube() : undefined); clearTimeout(reloj); const c = cuenta(); if (!c || !api) return Promise.resolve();
  const va = async (n = 0) => {
    const c0 = cambios; try {
      const r = await pide('guardar', { token: c.token, version: cuenta().version, datos: await empaca(A.vuelca()), resumen: resumen() });
      if (r.conflicto) { if (n > 3) throw Object.assign(Error(), { cod: 'red' }); const d = await abre(r.datos); if (cuenta()?.id !== S.uid) return; if (d) A.fusiona(d); A.ponCuenta({ ...cuenta(), version: r.version }); return va(n + 1); }
      if (cuenta()) A.ponCuenta({ ...cuenta(), version: r.version }); if (cambios === c0) A.ponSucio(false); estado.t = Date.now(); estado.mal = ''; // hasta que el servidor confirma, sigue pendiente
    } catch (e) { A.ponSucio(true); estado.mal = e.cod || 'interno'; if (e.cod === 'sesion') caduca(); throw e; }
  };
  subiendo = va().finally(() => { subiendo = null; avisa(); }); avisa(); return subiendo;
}
// Reportes de errores: primero a la cola de este dispositivo y de ahí a la hoja. Un servidor sin actualizar responde «accion»: se quedan en cola.
let vaciando = null; export const enCola = () => A.reportes().length;
export const reporta = async x => { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); A.ponReportes([...A.reportes(), { ...x, id, uid: cuenta()?.id || '', fecha: new Date().toISOString() }]); if (vaciando) await vaciando; await envia(); return !A.reportes().some(r => r.id === id); };
export function envia() {
  const c = cuenta(); if (!api || !c || vaciando) return vaciando || Promise.resolve();
  return vaciando = (async () => { for (const r of A.reportes().filter(r => !r.uid || r.uid === c.id)) { try { await pide('reporte', { ...r, token: c.token }); } catch (e) { return; } A.ponReportes(A.reportes().filter(x => x.id !== r.id)); } })().finally(() => { vaciando = null; });
}
function caduca() { A.ponCuenta(null); A.entrar(false); estado.mal = 'sesion'; }
// Al abrir: trae lo hecho en otro dispositivo. Si aquí hay algo sin subir, se juntan los dos.
export async function sincroniza() {
  const c = cuenta(); if (!c || !api || c.id !== S.uid) return; envia(); if (A.sucio()) return sube().catch(() => { });
  try { const r = await pide('cargar', { token: c.token, version: c.version }), d = await abre(r.datos); if (cuenta()?.id !== c.id) return; if (d) { if (A.sucio()) A.fusiona(d); else { A.usuario(c.id, d); await A.loadAll(c.id); A.ponSucio(false); } } A.ponCuenta({ ...cuenta(), version: r.version }); estado.t = Date.now(); estado.mal = ''; if (A.sucio()) return sube().catch(() => { }); }
  catch (e) { if (e.cod === 'sesion') caduca(); else estado.mal = e.cod || 'interno'; } avisa();
}
export async function sale() { const c = cuenta(); let subido = true; try { if (A.sucio() || subiendo) await sube(); } catch (e) { subido = false; } if (!subido) return false; pide('salir', { token: c.token }).catch(() => { }); A.ponCuenta(null); A.entrar(false); A.borraUsuario(c.id); await A.loadAll(S.usuarios[0] || 'yo'); return true; }
export async function borra(c) { const q = cuenta(); await pide('borrar', { token: q.token, clave: await deriva(c) }); A.ponCuenta(null); A.entrar(false); A.borraUsuario(q.id); await A.loadAll(S.usuarios[0] || 'yo'); }
alGuardar(() => { if (!api || cuenta()?.id !== S.uid) return; cambios++; A.ponSucio(true); clearTimeout(reloj); reloj = setTimeout(() => A.sucio() && sube().catch(() => { }), 25000); });
document.addEventListener('visibilitychange', () => { if (!api || !cuenta()) return; if (document.hidden) { if (A.sucio()) sube().catch(() => { }); } else if (Date.now() - (estado.t || 0) > 6e4) sincroniza(); });
addEventListener('online', () => A.sucio() && sube().catch(() => { }));
