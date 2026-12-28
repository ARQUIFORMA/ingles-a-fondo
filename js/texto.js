// Comparar respuestas en inglés y generar formas de palabras. Sin interfaz.
export const plano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const limpio = s => plano(s).replace(/[’‘`´]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
export const expandir = s => (' ' + limpio(s) + ' ').replace(/ won't /g, ' will not ').replace(/ can't | cannot /g, ' can not ')
  .replace(/n't /g, ' not ').replace(/'m /g, ' am ').replace(/'re /g, ' are ').replace(/'ll /g, ' will ').replace(/'ve /g, ' have ')
  .replace(/ (it|that|she|he|what|there)'s /g, ' $1 is ').replace(/ gonna /g, ' going to ').replace(/ wanna /g, ' want to ')
  .replace(/ d'you /g, ' do you ').replace(/'/g, '').replace(/\s+/g, ' ').trim();
export const igual = (a, b) => expandir(a) === expandir(b);
// Alinea palabra a palabra: ok, falta (ins) o sobra (del).
export function difer(modelo, texto) {
  const T = modelo.split(/\s+/), I = texto.trim().split(/\s+/).filter(Boolean);
  if (igual(modelo, texto)) return { ok: true, nota: 1, partes: T.map(w => [w, 'ok']) };
  const k = w => limpio(w).replace(/'/g, ''), a = T.map(k), b = I.map(k), m = a.length, n = b.length;
  const D = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) D[i][j] = a[i] === b[j] ? 1 + D[i + 1][j + 1] : Math.max(D[i + 1][j], D[i][j + 1]);
  const partes = []; let i = 0, j = 0;
  while (i < m || j < n) {
    if (i < m && j < n && a[i] === b[j]) { partes.push([T[i], 'ok']); i++; j++; }
    else if (j < n && (i >= m || D[i][j + 1] >= D[i + 1][j])) partes.push([I[j++], 'del']);
    else partes.push([T[i++], 'ins']);
  }
  return { ok: false, nota: D[0][0] / Math.max(m, n, 1), partes };
}
// Ideas clave que faltan en una respuesta libre: claves = [[nombre, [inicios de palabra]]]
export const faltan = (claves, t) => { const x = ' ' + expandir(t); return claves.filter(([, a]) => !a.some(w => x.includes(' ' + expandir(w)))).map(c => c[0]); };
export const hueco = u => new RegExp("(^|[^A-Za-z'])(" + u.answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ")(?![A-Za-z'])", 'i');

const V = /[aeiou]/, NO_DOBLA = /(open|happen|visit|listen|answer|enter|offer|suffer|remember|consider|deliver|develop|discover|cover|order|water|travel|cancel|edit|limit|benefit|profit|target|market|gather|whisper|wonder|matter|bother|render|foster|hinder|conquer|borrow|follow|show|grow|throw|know|draw|sew|fix|mix|box|tax|relax)$/;
const dobla = w => /[^aeiou][aeiou][bdgklmnprt]$/.test(w) && !NO_DOBLA.test(w) && (w.length < 5 || /(pped|pp|gin|mit|fer|cur|pel|gret|dmit|bid|get|stop|plan|drop|chop|skip|grab|trip|slip|shut|spin|swim|trim|knit|split|scan|chat|stir|step)$/.test(w));
export const ese = w => /(s|x|z|ch|sh)$/.test(w) || /^(go|do|potato|tomato|hero|echo|veto)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
export const ing = w => w === 'be' ? 'being' : /ie$/.test(w) ? w.slice(0, -2) + 'ying' : /[^eoy]e$/.test(w) && w.length > 2 ? w.slice(0, -1) + 'ing' : dobla(w) ? w + w.slice(-1) + 'ing' : w + 'ing';
export const ed = w => /e$/.test(w) ? w + 'd' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ied' : dobla(w) ? w + w.slice(-1) + 'ed' : w + 'ed';
const PL = { man: 'men', woman: 'women', child: 'children', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice', goose: 'geese', knife: 'knives', wife: 'wives', life: 'lives', leaf: 'leaves', wolf: 'wolves', shelf: 'shelves', half: 'halves', thief: 'thieves', loaf: 'loaves', sheep: 'sheep', fish: 'fish', deer: 'deer', species: 'species', series: 'series', aircraft: 'aircraft', crisis: 'crises', analysis: 'analyses', hypothesis: 'hypotheses', policeman: 'policemen', policewoman: 'policewomen', businessman: 'businessmen', businesswoman: 'businesswomen', fisherman: 'fishermen', housewife: 'housewives', grandchild: 'grandchildren', scarf: 'scarves' };
const INC = new Set('advice information furniture luggage homework knowledge research evidence news money music water rice bread milk weather traffic pollution progress happiness health equipment software electricity scaffolding feedback math physics jewelry clothes pants jeans scissors glasses wealth poverty sugar salt butter coffee tea snow rain air art love luck help work peace'.split(' '));
const COMP = { good: ['better', 'best'], bad: ['worse', 'worst'], far: ['further', 'furthest'], little: ['less', 'least'], many: ['more', 'most'], much: ['more', 'most'] };
export function formas(w, cat, irr) {
  const out = [], una = !/[ .\d-]/.test(w);
  if (!una) return out;
  if (cat.includes('n') && !/^[A-Z]/.test(w)) out.push(['Plural', INC.has(w) ? 'incontable: no lleva plural' : PL[w] || ese(w)]);
  if (cat.includes('v')) {
    const i = irr[w];
    if (w === 'be') out.push(['Presente', 'am / is / are']); else out.push(['He, she, it', w === 'have' ? 'has' : ese(w)]);
    out.push(['Pasado', i ? i.pas : ed(w)], ['Participio', i ? i.par : ed(w)], ['Forma -ing', ing(w)]);
  }
  if (cat.includes('a')) {
    const sil = (w.replace(/e$/, '').match(/[aeiouy]+/g) || []).length, y = /[^aeiou]y$/.test(w), corto = !/(ed|ing|ful|less|ous|al|ive|ble|ic|ant|ent)$/.test(w) && (sil === 1 || (sil === 2 && y));
    const b = y ? w.slice(0, -1) + 'i' : /e$/.test(w) ? w.slice(0, -1) : /[^aeiou][aeiou][bdgmnt]$/.test(w) ? w + w.slice(-1) : w;
    const c = COMP[w] || (corto ? [b + 'er', b + 'est'] : ['more ' + w, 'most ' + w]);
    out.push(['Comparativo', c[0]], ['Superlativo', 'the ' + c[1]]);
  }
  return out;
}
export function lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; }
const nes = s => plano(s).replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(el|la|los|las|un|una|unos|unas|lo|yo) (?=.)/, '');
const raizEs = s => s.replace(/(se)$/, '').replace(/(os|as|es|o|a|s)$/, '');
// Respuesta en español: admite cualquiera de los significados, género, número, artículos y una errata.
export function valeES(t, es, extra = []) {
  const x = nes(t); if (!x) return { ok: false }; const L = [...es.split(/[,;/]/), ...extra].map(nes).filter(Boolean), sg = es.split(/[,;/]/)[0].trim();
  if (L.includes(x)) return { ok: true }; if (x.length > 3 && L.some(o => raizEs(o) === raizEs(x) && raizEs(x).length > 2)) return { ok: true };
  if (x.length > 4 && L.some(o => lev(o, x) === 1)) return { ok: true, extra: 'Ojo con la ortografía: «' + sg + '».' }; return { ok: false };
}
