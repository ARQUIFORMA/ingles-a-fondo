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
export const puedeOir = () => !!Oido && !S.sinMicro;
export function oir(listo, error) {
  callar(); let hecho = false; const R = new Oido(); R.lang = S.perfil.primary_accent === 'UK' ? 'en-GB' : 'en-US'; R.maxAlternatives = 5;
  R.onresult = e => { hecho = true; listo([...e.results[0]].map(x => x.transcript)); };
  R.onerror = e => { hecho = true; if (e.error === 'aborted') return; if (e.error !== 'no-speech') S.sinMicro = true; error(e.error === 'no-speech' ? 'No se oyó nada. Prueba otra vez.' : 'Aquí no hay reconocimiento de voz. Dila en voz alta y compárate tú.'); };
  R.onend = () => { if (!hecho) error('No se oyó nada. Prueba otra vez.'); };
  try { R.start(); } catch (e) { S.sinMicro = true; error('Aquí no hay reconocimiento de voz. Dila en voz alta y compárate tú.'); }
  return () => { try { R.stop(); } catch (e) { } };
}
// Varias frases seguidas: escucha hasta que se pulsa parar y une lo reconocido.
export function oirLargo(listo, error) {
  callar(); let t = '', mal = ''; const R = new Oido(); R.lang = S.perfil.primary_accent === 'UK' ? 'en-GB' : 'en-US'; R.continuous = true; R.interimResults = true;
  R.onresult = e => { t = [...e.results].map(x => x[0].transcript).join(' '); }; R.onerror = e => { mal = e.error; };
  R.onend = () => { if (t.trim()) return listo([t]); if (mal === 'aborted') return; if (mal && mal !== 'no-speech') S.sinMicro = true; error(mal && mal !== 'no-speech' ? 'Aquí no hay reconocimiento de voz. Léelo en voz alta y compárate tú.' : 'No se oyó nada. Prueba otra vez.'); };
  try { R.start(); } catch (e) { S.sinMicro = true; error('Aquí no hay reconocimiento de voz. Léelo en voz alta y compárate tú.'); }
  return () => { try { R.stop(); } catch (e) { } };
}
// Grabarse para compararse con el modelo. Devuelve una función que para y entrega la URL del audio.
export async function grabar() {
  callar(); const st = await navigator.mediaDevices.getUserMedia({ audio: true }), R = new MediaRecorder(st), tr = []; R.ondataavailable = e => tr.push(e.data); R.start();
  return () => new Promise(f => { R.onstop = () => { st.getTracks().forEach(t => t.stop()); f(URL.createObjectURL(new Blob(tr, { type: R.mimeType }))); }; R.stop(); });
}
export const puedeGrabar = () => !!(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
