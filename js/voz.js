// Voz del navegador. Si no arranca, avisa a la interfaz para mostrar las palabras a ritmo.
import { S } from './almacen.js';
let turno = 0, guarda, activa = null, reloj; const oyentes = new Set();
export const enVoz = f => { oyentes.add(f); return () => oyentes.delete(f); };
const emite = x => oyentes.forEach(f => f(x));
export const voces = () => { try { return speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) { return []; } };
export function callar() { turno++; clearInterval(reloj); try { speechSynthesis.cancel(); } catch (e) { } emite(null); }
// Efectos cortos, sin archivos de audio.
let ctx; export function tono(ok) {
  if (!S.pref.sonido) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); const t = ctx.currentTime; (ok === 2 ? [523, 659, 784, 1047] : ok ? [659, 880] : [220, 175]).forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .08); g.gain.exponentialRampToValueAtTime(.12, t + i * .08 + .01); g.gain.exponentialRampToValueAtTime(.0001, t + i * .08 + .16); o.connect(g).connect(ctx.destination); o.start(t + i * .08); o.stop(t + i * .08 + .18); }); } catch (e) { }
}
export const suena = (t, r) => S.pref.sonido ? decir(t, r, true) : Promise.resolve(false);
export function decir(texto, ritmo, sinTexto) {
  let ocupada = false; try { ocupada = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) { }
  callar(); const t = turno, vivo = () => t === turno, r = ritmo || S.pref.ritmo; let empezo = false;
  return new Promise(fin => {
    const acaba = () => { if (vivo()) { emite(null); fin(true); } };
    const falla = () => {
      if (!vivo() || empezo) return; turno++; const y = turno; if (S.pref.sonido) activa = false; try { speechSynthesis.cancel(); } catch (e) { }
      const w = texto.split(/\s+/); let i = 0; if (sinTexto) return fin(false); emite(w[0]);
      reloj = setInterval(() => { if (y !== turno) return clearInterval(reloj); if (++i < w.length) emite(w[i]); else { clearInterval(reloj); emite(null); fin(false); } }, 420 / r);
    };
    if (!S.pref.sonido || !window.speechSynthesis || !window.SpeechSynthesisUtterance || (activa === false && !voces().length)) return falla();
    const u = new SpeechSynthesisUtterance(texto); guarda = u; const vs = voces(), ac = S.perfil.primary_accent === 'UK' ? /en.GB/i : /en.US/i;
    const v = vs.find(x => x.voiceURI === S.pref.voz) || vs.find(x => ac.test(x.lang) && x.localService) || vs.find(x => ac.test(x.lang)) || vs[0];
    if (v) u.voice = v; u.lang = v ? v.lang : S.perfil.primary_accent === 'UK' ? 'en-GB' : 'en-US'; u.rate = r;
    u.onstart = () => { empezo = activa = true; }; u.onend = () => empezo && acaba(); u.onerror = () => empezo ? acaba() : falla();
    const ya = () => { try { if (vivo()) speechSynthesis.speak(u); } catch (e) { falla(); } }; ocupada ? setTimeout(ya, 40) : ya(); // iOS exige hablar dentro del toque
    setTimeout(falla, 2600);
  });
}
const Oido = window.SpeechRecognition || window.webkitSpeechRecognition;
export const hayOido = !!Oido, esIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), enPantalla = () => !!navigator.standalone || matchMedia('(display-mode: standalone)').matches;
// Para elegir ejercicios: si el micrófono ha fallado del todo en esta sesión, no se proponen de hablar. El botón sigue ahí para reintentar.
export const puedeOir = () => hayOido && !S.sinMicro;
// listo(alternativas) o error(código). Devuelve la función que termina; con true, cancela sin avisar.
// En iPhone el resultado final o el aviso de fin a veces no llegan: se guarda lo parcial y hay relojes de seguridad.
export function oir(listo, error, { largo, oyendo } = {}) {
  callar(); try { ctx?.state === 'running' && ctx.suspend(); } catch (e) { }
  let R, L = [], mal = '', fin = false, pide = false, n = 0, calla, tope; const limpia = () => { clearTimeout(calla); clearTimeout(tope); };
  const acaba = () => { if (fin) return; fin = true; limpia(); try { R.abort(); } catch (e) { } if (L[0]?.trim()) { S.sinMicro = false; return listo(L); } if (/not-allowed|language/.test(mal)) S.sinMicro = true; error(mal === 'aborted' ? 'mudo' : mal || 'no-speech'); };
  const para = () => { pide = true; clearTimeout(tope); tope = setTimeout(acaba, 1500); try { R.stop(); } catch (e) { acaba(); } };
  const arranca = () => {
    const yo = R = new Oido(); mal = ''; R.lang = S.perfil.primary_accent === 'UK' ? 'en-GB' : 'en-US'; R.maxAlternatives = 5; R.interimResults = true; R.continuous = !!largo; let vivo = false;
    const oye = () => { if (fin || yo !== R || vivo) return; vivo = true; clearTimeout(tope); tope = setTimeout(para, largo ? 9e4 : 15e3); oyendo?.(''); };
    R.onstart = R.onaudiostart = oye;
    R.onresult = e => {
      if (fin || yo !== R) return; oye(); const T = [...e.results], p = []; // Android repite en cada trozo lo anterior: se queda el más largo
      T.forEach(x => { const t = x[0].transcript.trim(), u = p.at(-1); if (!t) return; if (u && t.toLowerCase().startsWith(u.toLowerCase())) p[p.length - 1] = t; else p.push(t); });
      const t = p.join(' '); L = T.length === 1 ? [...T[0]].map(x => x.transcript) : [t]; oyendo?.(t); clearTimeout(calla); if (!largo) { if (T.at(-1).isFinal) return acaba(); calla = setTimeout(para, 1800); }
    };
    R.onerror = e => { if (fin || yo !== R) return; mal = e.error || 'mudo'; clearTimeout(tope); tope = setTimeout(termina, 400); }; R.onend = () => { if (!fin && yo === R) termina(); };
    try { R.start(); } catch (e) { mal = 'mudo'; setTimeout(termina); } tope = setTimeout(() => { mal = 'mudo'; acaba(); }, 25e3); // incluye el rato de aceptar permisos
  };
  // Si el audio estaba ocupado (acababa de sonar una voz), se intenta una segunda vez.
  const termina = () => { if (fin) return; limpia(); if (!L.length && !pide && !n && /aborted|audio-capture|mudo/.test(mal)) { n++; R = null; tope = setTimeout(arranca, 350); return; } acaba(); };
  arranca(); return cancela => { if (cancela) { fin = true; limpia(); try { R?.abort(); } catch (e) { } } else para(); };
}
// Grabarse para compararse con el modelo. Devuelve una función que para y entrega la URL del audio.
export async function grabar() {
  callar(); const st = await navigator.mediaDevices.getUserMedia({ audio: true }), R = new MediaRecorder(st), tr = []; R.ondataavailable = e => tr.push(e.data); R.start();
  return () => new Promise(f => { R.onstop = () => { st.getTracks().forEach(t => t.stop()); f(URL.createObjectURL(new Blob(tr, { type: R.mimeType }))); }; R.stop(); });
}
export const puedeGrabar = () => !!(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
