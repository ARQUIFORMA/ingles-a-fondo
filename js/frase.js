// Frase en la que cada palabra se toca para oírla y ver cómo se dice, y entrenamiento por partes para las que cuestan.
import { html, useState, useEffect, Ico, Voz } from './ui.js';
import { aprox } from './datos.js';
import { busca } from './matiz.js';
import { compara, consejo, dicha, sonido, debil } from './oido.js';
import { decir, tono } from './voz.js';
import { S } from './almacen.js';
import { MiVoz } from './graba.js';
import { Micro } from './micro.js';
const pela = w => w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '');
// Ficha de una palabra: oírla, despacio, cómo suena, consejo, significado y repetirla.
export function Una({ w, oyo, cierra }) {
  const k = pela(w), i = sonido(k), d = debil(k), b = busca(k), [r, setR] = useState(null); useEffect(() => setR(null), [w]);
  return html`<div class=${'nota suelta' + (r?.ok ? ' ya' : '')} role="group" aria-label=${k}>${cierra && html`<button type="button" class="redondo" aria-label="Cerrar" onClick=${cierra}><${Ico} n="x"/></button>`}<p><b lang="en">${k}</b>${i && html` <span>${aprox(i)}</span> <span class="gris">/${i}/</span>`}</p>
    ${b.es && html`<p class="gris">${b.es}</p>`}${oyo && html`<p class="gris">Ha sonado como «<span lang="en">${oyo}</span>».</p>`}<p>${consejo(k, oyo || k)}</p>${d && html`<p class="gris">Dentro de una frase se encoge y suena rápido: «${d}».</p>`}
    <div class="botones"><${Voz} t=${k} txt="Oír"/><button type="button" class="voz" onClick=${() => decir(k, .55)}>Despacio</button><${Micro} listo=${L => { const ok = dicha(k, L); setR(ok ? { ok } : { t: L[0] }); tono(ok ? 1 : 0); }} txt="Repetir" fin="Parar" mini solo dice=${k}/></div>${r && html`<${MiVoz} t=${k}/>`}
    ${r && html`<p role="status" class=${r.ok ? 'bien' : 'fallo'}>${r.ok ? 'Ahora sí se entiende.' : html`Aún no: se ha oído «<span lang="en">${r.t}</span>».`}</p>`}</div>`;
}
// t = frase; W = resultado de compara() para colorearla.
// Con n y elige, la palabra tocada la enseña quien la usa (así el bloque fijo no crece).
export function Frase({ t, W, clase = '', n: nf, elige }) {
  const [ni, setNi] = useState(null), n = elige ? nf : ni, setN = elige || setNi, L = W || t.split(/\s+/).map(w => ({ w })); useEffect(() => setNi(null), [t]);
  return html`<p class=${'tocable frase ' + clase + (L.length < 3 ? ' corta' : L.length > 16 ? ' larga' : '')} lang="en">${L.map((x, i) => pela(x.w) ? html`<button type="button" key=${i} class=${x.ok === undefined ? '' : x.ok ? 'si' : 'no'} aria-pressed=${n === i} aria-label=${x.w + (x.ok === false ? ', no se ha entendido' : '')} onClick=${() => { setN(n === i ? null : i); if (n !== i && S.pref.sonido) decir(pela(x.w), undefined, true); }}>${x.w}</button> ` : x.w + ' ')}</p>${!elige && n != null && L[n] && html`<${Una} w=${L[n].w} oyo=${L[n].oyo} cierra=${() => setN(null)}/>`}`;
}
export const primera = W => { let i = W.findIndex(x => !x.ok && !debil(pela(x.w))); if (i < 0) i = W.findIndex(x => !x.ok); return i < 0 ? null : i; };
// Un fallo cada vez: el primero, o el que se toque en la frase.
export function Foco({ t, W, n, cierra }) {
  const L = W || t.split(/\s+/).map(w => ({ w })), x = n != null && L[n], q = W ? W.filter((y, i) => !y.ok && i !== n).length : 0;
  return html`${x && html`<${Una} key=${n + x.w} w=${x.w} oyo=${x.oyo} cierra=${cierra}/>`}${q > 0 && html`<p class="gris">${x && !x.ok ? q === 1 ? 'Queda otra palabra en rojo. Tócala arriba.' : `Quedan ${q} palabras más en rojo. Tócalas arriba.` : 'Toca arriba una palabra en rojo para ver cómo se dice.'}</p>`}`;
}
const VOC = /^[ˈˌ]?[aeiouæɑɔəɛɪʊʌɝɚ]/, OCL = /[tdpbkɡ]$/;
// Qué pasa entre dos palabras seguidas: se unen, se corta el aire, se funden…
export function union(a, b) {
  const x = sonido(a), y = sonido(b); if (!x || !y) return null; const f = x.slice(-1), i = y.replace(/^[ˈˌ]/, '')[0], par = `«${pela(a)} ${pela(b)}»`, uk = S.perfil.primary_accent === 'UK';
  if (/[td]$/.test(x) && i === 'j') return `${par}: la ${f} y la y se funden en «${f === 't' ? 'ch' : 'dy'}».`;
  if (VOC.test(y)) { if (f === 't' && /[aeiouæɑɔəɛɪʊʌɝɚr]t$/.test(x) && !uk) return `${par}: sin pausa, y la t suena suave, como la r de «cara».`; if (!/[aeiouæɑɔəɛɪʊʌɝɚ]$/.test(x)) return `${par}: sin pausa. El último sonido de «${pela(a)}» empieza la siguiente palabra.`; return ''; }
  if (f === i) return `${par}: los dos sonidos iguales se dicen una sola vez, un poco más largos.`;
  if (OCL.test(x)) return `${par}: la ${f === 'ɡ' ? 'g' : f} final no se suelta. Coloca la boca, corta el aire y pasa a la siguiente.`; return '';
}
export const tramos = t => (t.match(/[^.?!;:]+[.?!;:]*/g) || [t]).map(x => x.trim()).filter(x => pela(x));
// Del final hacia atrás: «all», «at all», «bad at all»… Así la melodía del final sale bien desde el principio.
export const escalera = t => { const W = t.split(/\s+/), n = W.length; if (n < 3) return [t]; const L = []; const paso = Math.max(1, Math.ceil((n - 1) / 5)); for (let k = n - paso; k > 0; k -= paso) L.push(W.slice(k).join(' ')); L.push(t); return L; };
export function PorPartes({ t, abierto }) {
  const T = tramos(t), largo = [...T].sort((a, b) => b.split(' ').length - a.split(' ').length)[0], [tr, setTr] = useState(T.length > 1 ? T.at(-1).split(' ').length > 2 ? T.at(-1) : largo : T[0]), E = escalera(tr), [n, setN] = useState(0), [r, setR] = useState(null), [ab, setAb] = useState(!!abierto), [f, setF] = useState(null);
  useEffect(() => { const x = tramos(t); setTr(x.at(-1).split(' ').length > 2 ? x.at(-1) : [...x].sort((a, b) => b.length - a.length)[0]); setN(0); setR(null); }, [t]);
  useEffect(() => setF(null), [t, tr, n]); if (t.split(/\s+/).length < 3) return null; const p = E[Math.min(n, E.length - 1)], W = p.split(/\s+/), fin = n === E.length - 1, sig = () => { setN(n + 1); setR(null); decir(E[n + 1], .8); };
  const U = W.slice(0, -1).map((w, i) => /[,.;:?!]$/.test(w) ? '' : union(w, W[i + 1])).filter(Boolean);
  return html`<details class="nota partes-voz" open=${ab} onToggle=${e => e.target.open !== ab && setAb(e.target.open)}><summary>¿Te cuesta decirla? Por partes</summary>${ab && html`<div class="campos">
    ${T.length > 1 && html`<div class="fichas" lang="en">${T.map(x => html`<button type="button" key=${x} aria-pressed=${x === tr} onClick=${() => { setTr(x); setN(0); setR(null); }}>${x}</button>`)}</div>`}
    <p class="gris">Parte ${n + 1} de ${E.length}. Se empieza por el final y se va añadiendo.</p>
    <div class="fijo"><${Frase} t=${p} W=${r?.W} clase="en" n=${f} elige=${setF}/><p>${W.map(w => debil(w) && W.length > 1 ? debil(w) : sonido(w) ? aprox(sonido(w)) : pela(w)).join(' ')}</p>
      <div class="junto"><${Micro} key=${p} listo=${L => { const x = compara(p, L); setR(x); setF(primera(x.W)); tono(x.nota >= .8 ? 1 : 0); }} dice=${p} txt=${r ? 'Repetir esta parte' : 'Decir esta parte'} principal=${!(r?.nota >= .8)}/>${!fin && html`<button type="button" class=${r?.nota >= .8 ? 'negro' : 'blanco'} onClick=${sig}>Siguiente</button>`}</div></div>
    ${r && html`<p role="status" class=${r.nota >= .8 ? 'bien' : 'fallo'}>${r.nota >= .8 ? fin ? 'Ya te sale entera.' : 'Bien. Añade la parte siguiente.' : 'Aún no se entiende todo.'}</p>`}
    <${Foco} t=${p} W=${r?.W} n=${f} cierra=${() => setF(null)}/>${r && html`<${MiVoz} t=${p}/>`}
    ${U.length > 0 && html`<ul>${U.map(u => html`<li key=${u}>${u}</li>`)}</ul>`}
    <div class="botones"><button type="button" class="voz" onClick=${() => decir(p)}><${Ico} n="voz"/>Escuchar</button><button type="button" class="voz" onClick=${() => decir(p, .55)}>Despacio</button></div>
    ${n > 0 && html`<button type="button" class="plano" onClick=${() => { setN(n - 1); setR(null); }}>Parte anterior</button>`}</div>`}</details>`;
}
