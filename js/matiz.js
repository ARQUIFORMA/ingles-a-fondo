// «¿Es esto lo que querías decir?»: reconoce el tiempo verbal de cada frase tuya y ofrece los demás, en los dos idiomas.
import { html, useState } from './ui.js';
import { S, A } from './almacen.js';
import { D } from './datos.js';
import { TIEMPOS, tiempo } from './tiempos.js';
import { ing, ed, ese } from './texto.js';
import { traduce, porque, AVISO } from './traduce.js';
import { tono } from './voz.js';
export const GLOSA = { ps: 'costumbre o hecho general', pc: 'pasa ahora, o es un plan ya cerrado', pas: 'ocurrió y terminó', pac: 'estaba en marcha, sin decir que acabó', pp: 'ocurrió y aún cuenta ahora, sin decir cuándo', ppc: 'empezó antes y sigue', pap: 'ocurrió antes que otra cosa pasada', papc: 'llevaba un rato pasando antes de otra cosa', fw: 'promesa, predicción o decisión del momento', fg: 'plan que ya tienes pensado' };
const EST = /^(know|want|like|need|believe|understand|love|hate|prefer|belong|own|seem|mean|be)$/, ADJ = /^(interesting|boring|exciting|amazing|surprising|tiring|frustrating|annoying|disappointing|relaxing|confusing|shocking|worrying|outstanding|missing|willing|married|tired|bored|excited|interested|worried|surprised|scared|used|supposed|closed|broken|lost|gone|done|born)$/;
let G, Pa, Pt, Es; function mapas() { if (G) return; G = {}; Pa = {}; Pt = {}; Es = {}; for (const o of D.pal.values()) if (o.cat?.includes('v') && /^[a-z]+$/.test(o.w)) { const i = D.irr[o.w]; G[ing(o.w)] ||= o.w; Es[ese(o.w)] ||= o.w; Es[o.w] = o.w; (i ? i.pas.split('/') : [ed(o.w)]).forEach(x => { Pa[x] ||= o.w; }); (i ? i.par.split('/') : [ed(o.w)]).forEach(x => { Pt[x] ||= o.w; }); } }
const PR = '\\b(I|you|he|she|it|we|they)', N = '( (?:never|also|already|just|always|still|really|often))?', B = [
  ['papc', `(had|'d) been`, 'G'], ['ppc', `(have|has|'ve|'s) been`, 'G'], ['fg', `(am|is|are|'m|'re|'s) going to`, 'B'], ['pac', '(was|were)', 'G'], ['pc', `(am|is|are|'m|'re|'s)`, 'G'], ['pp', `(have|has|'ve)`, 'T'], ['pap', '(had)', 'T'], ['fw', `(will|'ll)`, 'B'], ['pas', '()', 'P'], ['ps', '()', 'S']].map(([t, a, k]) => [t, k, new RegExp(PR + (a === '()' ? '()' : '(?: (?=[a-z])|(?=\'))' + a) + N + ' ([a-z]+)\\b', 'i')]);
// Devuelve { T, base, per, i, l, adv } o null. Solo frases afirmativas con pronombre: ahí no hay dudas.
export function mira(f) {
  mapas(); if (/\?|\b(if|wish|not|used to)\b|n't\b/i.test(f)) return null; let r = null;
  for (const [t, k, re] of B) { const m = re.exec(f); if (!m) continue; const w = m[4].toLowerCase(); if (ADJ.test(w) && k !== 'P') continue; const base = { G, T: Pt, P: Pa, S: Es, B: Es }[k][w]; if (!base || (k === 'B' && base !== w) || /^(be|have|do|can|will|must|may|might|should)$/.test(base) && k === 'S') continue; if (/^[PS]$/.test(k) && /^(cut|put|read|let|set|hit|shut|cost|hurt|quit|bet|spread)$/.test(w)) continue; if (k === 'S' && /^(he|she|it)$/i.test(m[1]) !== (w !== base)) continue; if (!r || m.index < r.i0) r = { T: t, base, per: m[1], i0: m.index, i: m.index + m[1].length, l: m[0].length - m[1].length, adv: m[3] || '', verbo: m[0].slice(m[1].length).trim() }; }
  return r;
}
export function otros(f, x) {
  const i = D.irr[x.base], v = { b: x.base, pas: i ? i.pas.split('/')[0] : ed(x.base), par: i ? i.par.split('/')[0] : ed(x.base), ing: ing(x.base), s3: ese(x.base) }, p = x.per.toLowerCase() === 'i' ? 'I' : x.per.toLowerCase() === 'it' ? 'he' : x.per.toLowerCase(), pasado = /\b(yesterday|ago|last (night|week|month|year|summer|weekend)|in (19|20)\d\d|when)\b/i.test(f), fut = /\b(tomorrow|tonight|next|soon)\b/i.test(f);
  const dura = /\b(since|for (years|months|weeks|days|hours|ages|a|an|\w+ (years|months|weeks|days|hours)))\b/i.test(f), L = (dura ? ['pp', 'ppc', ...(/since/i.test(f) ? [] : ['pas'])] : pasado ? ['pas', 'pac', 'pap'] : fut ? ['fg', 'fw', 'pc'] : ['ps', 'pc', 'pas', 'pac', 'pp', 'fg']).filter(t => !EST.test(x.base) || !/^(pc|pac|ppc)$/.test(t)); if (!L.includes(x.T)) L.unshift(x.T);
  return L.map(t => { if (t === x.T) return { t, en: f }; const [a, r] = tiempo(t).en(p, v); return { t, en: f.slice(0, x.i) + (a ? ' ' + a : '') + x.adv + ' ' + r + f.slice(x.i + x.l) }; });
}
// Una frase tuya: qué has dicho de verdad y, si no era eso, cuál es la forma buena. Lo que cambies va a Errores.
export function Matiz({ en, es, tid, cambia }) {
  const [x] = useState(() => mira(en)), [ab, setAb] = useState(null), [el, setEl] = useState(''), [av, setAv] = useState(''); if (!x) return html`<div class="par"><p lang="en"><b>${en}</b></p>${es && html`<p>${es}</p>`}</div>`;
  const abre = async () => { const L = otros(en, x); setAb(L); const t = await traduce(L.map(o => o.en)); setAb(L.map((o, i) => ({ ...o, es: t[i] || (o.en === en ? es : '') }))); setAv(AVISO[porque()] || ''); };
  const elige = o => {
    setEl(o.t); if (o.t === x.T) return tono(1); tono(0); const q = S.textos.find(t => t.text_id === tid); if (!q) return; const E = JSON.parse(q.errors_json || '[]'), T = tiempo(o.t);
    E.push({ m: en, b: o.en, t: 'tiempo', p: `${T.n}: ${GLOSA[o.t]}.`, fm: en, fb: o.en, es: o.es || '' }); A.saveTexto({ ...q, errors_json: JSON.stringify(E) }); A.logAttempt({ card_id: 'w:' + tid + '.' + (E.length - 1), mode: 'texto', correct: false, self_score: 1, user_input: en, expected: o.en, error_type: 'tiempo', response_ms: 5000 }); cambia?.('w:' + tid + '.' + (E.length - 1));
  };
  const T = tiempo(x.T), sel = ab?.find(o => o.t === el);
  return html`<div class="par matiz"><p lang="en"><b>${en}</b></p>${es && html`<p>${es}</p>`}<p class="gris"><span lang="en">${x.verbo}</span> es ${T.n.toLowerCase()}: ${GLOSA[x.T]}.</p>
    ${!ab ? html`<button class="blanco" onClick=${abre}>¿Querías decir otra cosa?</button>` : !el ? html`<p>Elige lo que querías decir:</p><div class="opciones">${ab.map(o => html`<button key=${o.t} onClick=${() => elige(o)}><span><b lang="en">${o.en}</b>${o.es && html`<span>${o.es}</span>`}<small>${tiempo(o.t).n}: ${GLOSA[o.t]}</small></span></button>`)}</div>${av && html`<p class="gris">${av}</p>`}`
      : html`<p class=${el === x.T ? 'bien' : 'fallo'} role="status">${el === x.T ? 'Entonces está bien elegido.' : html`Entonces es: <b lang="en">${sel.en}</b>`}</p>${el !== x.T && html`<p class="gris">Guardado en Errores: te lo volveré a preguntar.</p>`}`}</div>`;
}
// Frase en la que se puede tocar cada palabra para ver qué significa.
// Palabra del diccionario que hay detrás de una forma: moved, cities, better, slowly…
const RARAS = { better: 'good', best: 'good', worse: 'bad', worst: 'bad', children: 'child', men: 'man', women: 'woman', people: 'people', found: 'find', lay: 'lie', feet: 'foot', teeth: 'tooth', had: 'have', did: 'do', am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be', has: 'have', "i'm": 'I', me: 'I', an: 'a', shelves: 'shelf', lives: 'life', knives: 'knife' };
export function busca(x) {
  mapas(); const k = x.replace(/[’]/g, "'").replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '').toLowerCase(), q = k.replace(/'(s|ll|ve|re|d|m)$/, ''), c = [RARAS[k], k, G[k], Pa[k], Pt[k], Es[k], q, RARAS[q], Es[q], k.replace(/ies$/, 'y'), k.replace(/s$/, ''), k.replace(/es$/, ''), k.replace(/i(er|est|ly)$/, 'y'), k.replace(/(er|est|ly)$/, ''), k.replace(/(r|st)$/, ''), k.replace(/(.)\1(er|est)$/, '$1'), k.replace(/ly$/, 'le'), k[0]?.toUpperCase() + k.slice(1)];
  const b = c.map(z => z && D.pal.get(z)).find(o => o?.es), g = D.glosa[k], us = k.replace(/is(e|ed|es|ing)$/, 'iz$1').replace(/our/, 'or').replace(/ll(ed|ing)$/, 'l$1');
  if (g) return /'/.test(k) || !b ? { k, es: g } : { k, b: b.w, es: g }; if (b) return { k, b: b.w, es: b.es, auto: b.auto };
  if (us !== k) return { ...busca(us), k }; return { k, es: /^[^\w]*[A-Z]/.test(x) ? 'Nombre propio' : '' };
}
export function Tocable({ t }) {
  const [w, setW] = useState(null);
  return html`<p lang="en" class="tocable">${t.split(/(\s+)/).map((x, i) => /\w/.test(x) ? html`<button key=${i} type="button" aria-pressed=${w?.i === i} onClick=${() => setW(w?.i === i ? null : { i, ...busca(x) })}>${x}</button>` : x)}</p>${w && html`<p role="status"><b lang="en">${w.k}</b>${w.b && w.b !== w.k ? html` (de <span lang="en">${w.b}</span>)` : ''}: ${w.es || 'no está en el diccionario'}</p>`}`;
}
