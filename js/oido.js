// Compara lo leído en voz alta con el modelo, palabra a palabra, y explica cada fallo. Sin interfaz.
import { D } from './datos.js';
import { expandir, limpio, lev } from './texto.js';
const U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), DE = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
const num = n => n < 20 ? U[n] : n < 100 ? DE[n / 10 | 0] + (n % 10 ? ' ' + U[n % 10] : '') : n < 1000 ? U[n / 100 | 0] + ' hundred' + (n % 100 ? ' ' + num(n % 100) : '') : String(n);
// El reconocedor escribe «7:00», «200» o «£5»: se pasa a palabras.
const letras = (t, en) => t.replace(/£(\d+)/g, '$1 pounds').replace(/\$(\d+)/g, '$1 dollars').replace(/(\d+):00/g, (_, h) => num(+h) + (/o'clock/i.test(en) ? " o'clock" : '')).replace(/(\d+):30/g, (_, h) => /half past/i.test(en) ? 'half past ' + num(+h) : num(+h) + ' thirty').replace(/\d+(st|nd|rd|th)\b/g, m => ({ 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 7: 'seventh', 8: 'eighth' })[parseInt(m)] || m).replace(/\d+/g, n => num(+n));
const sinAp = k => k.replace(/'/g, ''), ipa = w => {
  const x = String(w).toLowerCase().replace(/[’]/g, "'").replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''), de = k => D.pal.get(k)?.ipa || D.ipa[k] || '', y = de(x) || D.pal.get(w)?.ipa || de(orto(x)) || (x === limpio(w) ? '' : de(limpio(w))); if (y || !x) return y;
  // Formas regulares: works, moved, going.
  const s = /^(.+?)(?:'s|s)$/.exec(x), b = s && (de(s[1]) || de(s[1].replace(/ie$/, 'y')) || de(s[1].replace(/e$/, ''))); if (b) return b + (/[szʃʒ]$/.test(b) ? 'ɪz' : /[ptkfθ]$/.test(b) ? 's' : 'z');
  const raiz = z => de(z) || de(z + 'e') || de(z.replace(/(.)\1$/, '$1')) || de(z.replace(/i$/, 'y')), d = /^(.{2,})ed$/.exec(x), g = /^(.{2,})ing$/.exec(x), p = d ? raiz(d[1]) : g ? raiz(g[1]) : ''; return !p ? '' : g ? p + 'ɪŋ' : p + (/[td]$/.test(p) ? 'ɪd' : /[ptkfsθʃ]$/.test(p) ? 't' : 'd');
};
const orto = w => w.replace(/is(e|es|ed|ing)$/, 'iz$1').replace(/our/g, 'or').replace(/ll(ed|ing|er)$/, 'l$1').replace(/^grey$/, 'gray').replace(/^cheque$/, 'check').replace(/tre$/, 'ter').replace(/^mr$/, 'mister').replace(/^mrs$/, 'missus').replace(/^dr$/, 'doctor');
const mismo = (a, b) => a === b || orto(a) === orto(b) || (!!ipa(a) && ipa(a) === ipa(b));
const nombre = (w, i, T) => /^[«"(]*[A-Z][a-z]/.test(w) && !D.pal.get(limpio(w)) && !D.pal.get(limpio(w).replace(/s$|ed$|ing$|'s$/, '')) && (i > 0 && !/[.!?»]$/.test(T[i - 1]) || /^(Emma|Della|Jim|Virginia|Washington|Utterson|Jekyll|Hyde)/.test(w));
export function compara(en, L) {
  const T = en.split(/\s+/), a = [], de = []; T.forEach((w, i) => (sinAp(expandir(w)) || '').split(' ').filter(Boolean).forEach(x => { a.push(x); de.push(i); }));
  return (Array.isArray(L) ? L : [L]).map(t => {
    let b = sinAp(expandir(letras(t || '', en))).split(' ').filter(Boolean);
    // «every day» y «everyday», «week end» y «weekend» suenan igual.
    for (let k = 0; k < b.length - 1; k++) if (a.includes(b[k] + b[k + 1])) b.splice(k, 2, b[k] + b[k + 1]);
    for (let k = 0; k < b.length; k++) for (let i = 0; i < a.length - 1; i++) if (b[k] === a[i] + a[i + 1] && !a.includes(b[k])) { b.splice(k, 1, a[i], a[i + 1]); break; }
    const m = a.length, n = b.length, M = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0)), eq = (i, j) => mismo(a[i], b[j]);
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) M[i][j] = eq(i, j) ? 1 + M[i + 1][j + 1] : Math.max(M[i + 1][j], M[i][j + 1]);
    const W = T.map(w => ({ w, ok: true, oyo: '' })), partes = []; let i = 0, j = 0, A = [], B = [];
    const cierra = () => { A.forEach((x, k) => { const c = B.length === A.length ? B[k] : [...B].sort((p, q) => lev(a[x], p) - lev(a[x], q))[0], o = W[de[x]]; if (nombre(o.w, de[x], T)) return; o.ok = false; o.oyo = c && lev(a[x], c) < Math.max(3, a[x].length * .7) ? c : ''; }); partes.push(...B.map(x => [x, 'del'])); A = []; B = []; };
    while (i < m || j < n) if (i < m && j < n && eq(i, j) && M[i][j] === 1 + M[i + 1][j + 1]) { cierra(); i++; j++; } else if (j < n && (i >= m || M[i][j + 1] >= M[i + 1][j])) B.push(b[j++]); else A.push(i++);
    cierra(); const V = W.filter(x => limpio(x.w)), bien = V.filter(x => x.ok).length;
    return { t, W, nota: bien / Math.max(1, V.length), ok: bien === V.length, partes: W.map(x => [x.w, x.ok ? 'ok' : 'ins']) };
  }).sort((x, y) => y.nota - x.nota)[0];
}
// ¿Se ha dicho bien una palabra suelta?
export const dicha = (w, L) => (L || []).some(t => { const x = expandir(letras(t, w)).split(' '), k = expandir(w).split(' '); return k.every(q => x.some(y => mismo(sinAp(q), sinAp(y)))); });
const SORDA = /[ptkfsθʃ]$/, base = w => { const x = limpio(w).replace(/ed$/, ''); return [x, x + 'e', x.replace(/(.)\1$/, '$1'), x.replace(/i$/, 'y')].find(k => D.pal.get(k)?.ipa); };
const SON = [['θ', 'La «th» de «think»: lengua entre los dientes y sopla, como la z de «zapato» en España.'], ['ð', 'La «th» de «this»: lengua entre los dientes y con voz, como la d de «nada».'], ['dʒ', 'La «j» empieza con una d: «dya». No es la y suave ni la j española.'], ['ʃ', '«sh»: como al mandar callar, sin el golpe de la «ch».'], ['v', '«v»: dientes de arriba sobre el labio de abajo y que vibre. No es una b.'], ['ŋ', '«ng»: el sonido sale por la nariz y no se marca la g final.'], ['z', 'La s suena con vibración, como el zumbido de una abeja.'], ['ɝ', 'La vocal con r: lengua recogida hacia atrás, sin vibrar la r.'], ['aʊ', 'Son dos vocales: «au», abriendo mucho la boca al principio.'], ['oʊ', 'Son dos vocales seguidas: «ou».'], ['eɪ', 'Son dos vocales seguidas: «ei».'], ['aɪ', 'Son dos vocales seguidas: «ai».'], ['ɑ', 'Una a larga y abierta, aunque se escriba con o.'], ['ɔ', 'Una o abierta, con la mandíbula baja.'], ['ɪ', 'La «i» corta es relajada, a medio camino de la e. No la estires.'], ['æ', 'Boca muy abierta, entre la a y la e.'], ['ʌ', 'Una a corta y seca, con la boca poco abierta.'], ['ʊ', 'Una u corta y relajada, sin poner morritos.'], ['r', 'La r inglesa no golpea el paladar: lengua hacia atrás, sin vibrar.'], ['h', 'La h es solo aire, como empañar un cristal. Más suave que la j.'], ['i', 'La i larga: estira los labios y alárgala.'], ['w', 'Empieza con los labios en u, sin meter una g delante.']];
// Consejo para una palabra fallada: compara lo que se oyó con lo que tocaba.
export function consejo(w, oyo) {
  const x = limpio(w), o = limpio(oyo || ''), p = ipa(x) || ipa(base(x) || ''), sob = sinAp(x);
  if (o && /s$/.test(sob) && !/ss$/.test(sob) && (sob === o + 's' || sob === o + 'es' || sob.replace(/ies$/, 'y') === o)) return 'Se ha perdido la -s final. Márcala: cambia el significado.';
  if (/ed$/.test(x) && base(x)) { const q = ipa(base(x)), como = /[td]$/.test(q) ? '«id», una sílaba más' : SORDA.test(q) || /tʃ$/.test(q) ? 'una t pegada, sin decir la e' : 'una d pegada, sin decir la e'; return (o && !/(ed|t|d)$/.test(o) ? 'Falta el pasado. ' : '') + `La -ed de «${x}» suena como ${como}.`; }
  if (/^s[ptkcmnlfqw]/.test(x)) return 'Empieza directo en la s, sin una e delante.';
  if (o && o.length < sob.length && sob.startsWith(o)) return `Se ha perdido el final: marca «${sob.slice(o.length)}».`;
  const po = ipa(o); if (p && po) { const s = SON.find(([s]) => p.includes(s) && !po.includes(s)); if (s) return s[1]; }
  if (/^(wr|kn|gn)/.test(x)) return `La ${x[0]} no se pronuncia.`; if (/(mb|lk|lf)$/.test(x)) return `En «${x}» hay una letra muda: ${/mb$/.test(x) ? 'la b' : 'la l'}.`;
  return SON.find(([s]) => p.includes(s))?.[1] || (oyo ? 'Dila más despacio y separa cada sonido.' : 'No se ha oído. Dila un poco más alto y sin juntarla con la anterior.');
}
// Lectura con enlaces: dónde se une el final de una palabra con el principio de la siguiente, y qué palabras se encogen.
const DEBIL = { a: 'a', an: 'an', the: 'de', to: 'ta', of: 'av', and: 'an', for: 'fer', from: 'fram', at: 'at', was: 'was', were: 'uer', that: 'dat', can: 'quen', have: 'jav', has: 'jas', had: 'jad', you: 'yu', your: 'yor', his: 'is', her: 'er', him: 'im', them: 'dem', as: 'as', but: 'bat', or: 'or', i: 'ai', he: 'ji', she: 'shi', we: 'ui', it: 'it', is: 'is', are: 'ar', my: 'mai', in: 'in', on: 'on' };
export const enlaces = en => { const W = en.split(/\s+/); return W.slice(0, -1).map((w, i) => { const s = limpio(W[i + 1]), v = ipa(s) ? /^ˈ?[aeiouæɑɔəɛɪʊʌɝɚ]/.test(ipa(s)) : /^[aeio]/.test(s), q = ipa(limpio(w)), c = q ? /[^aeiouæɑɔəɛɪʊʌɝɚ]$/.test(q) : /[^aeiouyw'.,]$/.test(limpio(w)) || /[^aeiou]ed$/.test(limpio(w)); return v && c && !/[.,!?»:;]$/.test(w); }); };
export const debil = w => DEBIL[limpio(w)] || ''; export const sonido = w => ipa(limpio(w));
