// Traduce al español frases escritas por el usuario. Primero el traductor del navegador (Chrome de escritorio, sin enviar nada); si no, MyMemory.
import { AP, DE } from './idioma.js';
import { S } from './almacen.js';
const ya = new Map(); let local, motivo = '';
export const porque = () => motivo;
// Llamar dentro de un toque: Chrome solo descarga su traductor así. La primera vez se usa el servicio en línea mientras baja.
export function prepara() { try { if (local || !self.Translator || S.pref.trad === false) return; const o = { sourceLanguage: 'en', targetLanguage: 'es' }; self.Translator.create(o).then(t => { local = t; }).catch(() => { }); } catch (e) { } }
export async function traduce(frases) {
  motivo = ''; if (S.pref.trad === false) { motivo = 'off'; return frases.map(() => ''); }
  return Promise.all(frases.map(async f => {
    if (!f) return ''; if (ya.has(f)) return ya.get(f); let es = '';
    try {
      if (local) es = await local.translate(f);
      else { const c = new AbortController(), z = setTimeout(() => c.abort(), 9000), r = await fetch('https://api.mymemory.translated.net/get?' + new URLSearchParams({ q: f.slice(0, 480), langpair: AP.cod + '|' + DE.cod, mt: '1' }), { signal: c.signal }); clearTimeout(z); const d = await r.json(); if (+d.responseStatus === 429 || /^MYMEMORY WARNING/.test(d.responseData?.translatedText)) motivo = 'cupo'; else if (+d.responseStatus !== 200) motivo ||= 'fallo'; else es = (d.matches || []).find(m => m['created-by'] === 'MT!')?.translation || d.responseData.translatedText; }
    } catch (e) { motivo ||= 'fallo'; }
    if (es) ya.set(f, es); return es || '';
  }));
}
export const AVISO = { cupo: 'Hoy se ha agotado el cupo gratuito del traductor. Mañana vuelve a funcionar.', fallo: 'El traductor no ha respondido. Prueba otra vez con conexión.' };
export const frasesDe = t => (t.match(/[^.!?\n]+[.!?]*/g) || []).map(s => s.trim()).filter(s => /[a-z]/i.test(s));
