// Voz del navegador. Si no arranca, avisa a la interfaz para mostrar las palabras a ritmo.
import { S } from './almacen.js';
let turno = 0, guarda, activa = null, reloj; const oyentes = new Set();
export const enVoz = f => { oyentes.add(f); return () => oyentes.delete(f); };
const emite = x => oyentes.forEach(f => f(x));
export const voces = () => { try { return speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) { return []; } };
export function callar() { turno++; clearInterval(reloj); try { speechSynthesis.cancel(); } catch (e) { } emite(null); }
export function decir(texto, ritmo, sinTexto) {
  let ocupada = false; try { ocupada = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) { }
  callar(); const t = turno, vivo = () => t === turno, r = ritmo || S.pref.ritmo; let empezo = false;
  return new Promise(fin => {
    const acaba = () => { if (vivo()) { emite(null); fin(true); } };
    const falla = () => {
      if (!vivo() || empezo) return; turno++; const y = turno; activa = false; try { speechSynthesis.cancel(); } catch (e) { }
      const w = texto.split(/\s+/); let i = 0; if (sinTexto) return fin(false); emite(w[0]);
      reloj = setInterval(() => { if (y !== turno) return clearInterval(reloj); if (++i < w.length) emite(w[i]); else { clearInterval(reloj); emite(null); fin(false); } }, 420 / r);
    };
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance || (activa === false && !voces().length)) return falla();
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
  callar(); let hecho = false; const R = new Oido(); R.lang = 'en-US';
  R.onresult = e => { hecho = true; listo(e.results[0][0].transcript); };
  R.onerror = e => { hecho = true; if (e.error === 'aborted') return; if (e.error !== 'no-speech') S.sinMicro = true; error(e.error === 'no-speech' ? 'No se oyó nada. Prueba otra vez.' : 'Aquí no hay reconocimiento de voz. Dila en voz alta y compárate tú.'); };
  R.onend = () => { if (!hecho) error('No se oyó nada. Prueba otra vez.'); };
  try { R.start(); } catch (e) { S.sinMicro = true; error('Aquí no hay reconocimiento de voz. Dila en voz alta y compárate tú.'); }
  return () => { try { R.stop(); } catch (e) { } };
}
