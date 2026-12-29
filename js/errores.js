// Clasifica cada fallo y agrupa los pendientes. Se supera con dos aciertos seguidos después del último fallo.
import { S } from './almacen.js';
import { ficha } from './datos.js';
import { limpio, expandir, lev } from './texto.js';
export const TIPOS = {
  vocab: ['Palabras que no salen', '🧩', 'Dilas en voz alta dentro de una frase tuya. Recordar con esfuerzo fija más que releer.'],
  tiempo: ['Tiempos y formas verbales', '⏳', 'Mira primero cuándo pasa. Después elige el auxiliar y, al final, la forma del verbo.'],
  tercera: ['La -s de he, she, it', '🔚', 'En presente simple: she works. Con does desaparece: does she work?'],
  irregular: ['Verbos irregulares', '🔀', 'Apréndelos por parecido: sing, sang, sung; drink, drank, drunk.'],
  trampa: ['Calcos del español', '🪤', 'La frase existe en español, pero en inglés se dice de otra manera. Memoriza el bloque entero.'],
  prep: ['Preposiciones', '📍', 'No se traducen: van pegadas al verbo o al adjetivo. Aprende «depend on», no solo «depend».'],
  articulo: ['A, an, the', '🅰️', 'En general, sin «the»: I love music. Con algo concreto, «the»: the music you like.'],
  orden: ['Orden de las palabras', '🔃', 'Sujeto, verbo, objeto. El adjetivo va antes del nombre y el sujeto no se omite.'],
  orto: ['Ortografía', '✏️', 'Escríbela una vez mirando y otra sin mirar.'],
  oido: ['Lo que se escapa al oído', '👂', 'Baja la velocidad a 0,65x, repite y vuelve a la normal.'],
  pron: ['Pronunciación', '🗣️', 'Escucha, exagera el sonido y grábate para comparar.'],
  charla: ['Qué decir en una conversación', '💬', 'Aprende la frase modelo como un bloque y dila en voz alta antes de volver a la conversación.'],
  otro: ['Otros detalles', '🔎', 'Lee la explicación y vuelve a escribir la frase.']
};
const PREP = /^(in|on|at|to|for|of|with|by|from|about|since|into|over|under|up|off|out|down)$/, ART = /^(a|an|the)$/;
export function clasifica(e, t) {
  const m = e.modo; if (e.k === 'w') return e.w.t; if (e.k === 'd') return 'charla'; if (e.k === 'x') return 'tiempo'; if (e.k === 'r') return e.R.tipo[0]; if (m === 'habla' || m === 'di') return 'pron'; if (m === 'par' || m === 'oye') return 'oido';
  if (!t) return e.k === 't' ? 'tiempo' : e.k === 'i' ? 'irregular' : 'vocab';
  if (e.k === 'v' || e.k === 'j') return m === 'dictaES' ? 'oido' : e.resp === 'es' || e.mc ? 'vocab' : lev(limpio(t), limpio(e.en)) <= 2 ? 'orto' : m === 'dicta' ? 'oido' : 'vocab';
  if (e.k === 'i') return lev(limpio(t), limpio(e.en)) <= 2 ? 'orto' : 'irregular';
  const a = expandir(e.en).split(' '), b = expandir(t).split(' '), fa = a.filter(w => !b.includes(w)), so = b.filter(w => !a.includes(w));
  if (!fa.length && !so.length) return 'orden'; const D = [...fa, ...so];
  if (D.every(w => ART.test(w))) return 'articulo'; if (D.every(w => PREP.test(w))) return 'prep';
  if (fa.length === 1 && so.length === 1) { const [x, y] = [fa[0], so[0]]; if (e.k === 't' && (x === y + 's' || x === y + 'es' || y === x + 's' || y === x + 'es' || (x === 'does' && y === 'do'))) return 'tercera'; if (lev(x, y) === 1 && x.length > 3) return 'orto'; }
  return m === 'dicta' ? 'oido' : e.k === 't' ? 'tiempo' : e.u?.pilar === '4' || m === 'caza' ? 'trampa' : 'vocab';
}
export function errores() {
  const M = new Map();
  for (const a of S.log) {
    const x = M.get(a.card_id); if (!a.correct) M.set(a.card_id, { ...a, veces: (x?.veces || 0) + 1, bien: 0 });
    else if (x && !/^(conoce|pasado|participio|elige|eligeES|verdad|oye)$/.test(a.mode)) x.bien++;
  }
  const v = [...M.values()].filter(x => ficha(x.card_id) && !S.rev[x.card_id]?.known).map(x => ({ ...x, tipo: TIPOS[x.error_type] ? x.error_type : { t: 'tiempo', i: 'irregular', p: 'oido', w: 'otro', d: 'charla', r: 'tiempo', x: 'tiempo', l: 'pron' }[x.card_id[0]] || 'vocab' })).reverse();
  return { pend: v.filter(x => x.bien < 2), ok: v.filter(x => x.bien >= 2) };
}
