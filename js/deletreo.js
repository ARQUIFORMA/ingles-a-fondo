// Deletrear y pronunciar: nombres de las letras, deletrear de oído y en voz alta, y qué sonido hace cada grupo de letras.
import { html, useState, useRef, Ico, Voz, Seg, Cab, Trad, Barra, practicar } from './ui.js';
import { S, A } from './almacen.js';
import { D, NIV, ids, ficha, baraja, aprox } from './datos.js';
import { decir, callar, tono, puedeOir } from './voz.js';
import { sonido, dicha } from './oido.js';
import { MiVoz } from './graba.js';
import { Micro } from './micro.js';
const uk = () => S.perfil.primary_accent === 'UK';
// letra: [cómo se lo digo a la voz, lectura aproximada, alfabeto de teléfono]
const L = { a: ['A.', 'ei', 'Alfa'], b: ['bee', 'bi', 'Bravo'], c: ['see', 'si', 'Charlie'], d: ['dee', 'di', 'Delta'], e: ['E.', 'i', 'Echo'], f: ['eff', 'ef', 'Foxtrot'], g: ['gee', 'dyi', 'Golf'], h: ['aitch', 'eich', 'Hotel'], i: ['eye', 'ai', 'India'], j: ['jay', 'dyei', 'Juliett'], k: ['kay', 'kei', 'Kilo'], l: ['ell', 'el', 'Lima'], m: ['em', 'em', 'Mike'], n: ['en', 'en', 'November'], o: ['oh', 'ou', 'Oscar'], p: ['pea', 'pi', 'Papa'], q: ['queue', 'kiu', 'Quebec'], r: ['are', 'ar', 'Romeo'], s: ['ess', 'es', 'Sierra'], t: ['tea', 'ti', 'Tango'], u: ['you', 'iu', 'Uniform'], v: ['vee', 'vi', 'Victor'], w: ['double you', 'dábol-iu', 'Whiskey'], x: ['ex', 'eks', 'X-ray'], y: ['why', 'uai', 'Yankee'], z: ['zee', 'si', 'Zulu'] };
const SIG = { '@': ['at', 'at'], '.': ['dot', 'dot'], '-': ['hyphen', 'jáifen'], '_': ['underscore', 'ánderskor'], "'": ['apostrophe', 'apóstrofi'], ' ': ['space', 'espéis'], '/': ['slash', 'slash'] }, NUM = [['zero', 'síerou'], ['one', 'uán'], ['two', 'tu'], ['three', 'zri'], ['four', 'for'], ['five', 'faiv'], ['six', 'siks'], ['seven', 'séven'], ['eight', 'eit'], ['nine', 'nain']];
const dato = c => { const k = c.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); if (k === 'z' && uk()) return ['zed', 'sed', 'Zulu']; return L[k] || SIG[k] || NUM[k] || [c, c]; };
export const deletrea = w => [...w].map(c => dato(c)[0]).join(', ');
const di = (w, r = .75) => decir(deletrea(w), r);
// Letras de una palabra con su nombre debajo; cada una se toca para oírla.
export function Letras({ w, marca, fono }) { return html`<div class="letras">${[...w].map((c, i) => html`<button type="button" key=${i} class=${marca ? marca[i] ? 'si' : 'no' : ''} aria-label=${'Oír la letra ' + c} onClick=${() => decir(dato(c)[0])}><b lang="en">${c === ' ' ? '␣' : c}</b><small>${dato(c)[1]}</small>${fono && html`<small lang="en">${dato(c)[2] || ''}</small>`}</button>`)}</div><button type="button" class="voz" onClick=${() => di(w)}><${Ico} n="voz"/>Oírla deletreada</button>`; }
// Lo que escribe el reconocedor cuando se deletrea: «see a tea», «C A T», «double t», «cat»…
const OYE = { ay: 'a', hey: 'a', eh: 'a', bee: 'b', be: 'b', see: 'c', sea: 'c', dee: 'd', he: 'e', ee: 'e', eff: 'f', ef: 'f', if: 'f', gee: 'g', aitch: 'h', age: 'h', eye: 'i', jay: 'j', kay: 'k', okay: 'k', ell: 'l', el: 'l', em: 'm', am: 'm', en: 'n', an: 'n', and: 'n', oh: 'o', owe: 'o', pea: 'p', pee: 'p', queue: 'q', cue: 'q', are: 'r', our: 'r', ess: 's', as: 's', tea: 't', tee: 't', you: 'u', vee: 'v', we: 'v', ex: 'x', axe: 'x', why: 'y', zee: 'z', zed: 'z', said: 'z' };
export function oyeLetras(w, alt) {
  const q = w.toLowerCase().replace(/[^a-z]/g, ''); let mejor = null;
  for (const t of alt) {
    const T = t.toLowerCase().replace(/double[- ]?(you|u)\b/g, ' w ').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean); let s = '', junto = false;
    if (T.join('') === q) { s = q; junto = T.length === 1 && q.length > 1 && !/^[A-Z.\- ]+$/.test(t.trim()); }
    else for (let i = 0; i < T.length; i++) { let x = T[i], v = 1; if (x === 'double' && T[i + 1]) { x = T[++i]; v = 2; } if (x.length === 1) s += x.repeat(v); else if (OYE[x] && !(x.length > 2 && q.startsWith(s + x))) s += OYE[x].repeat(v); else s += x; }
    const M = casa(q, s), n = M.filter(Boolean).length / Math.max(q.length, s.length || 1); if (!mejor || n > mejor.nota) mejor = { nota: n, s, M, junto, ok: s === q };
  } return mejor;
}
// Qué letras de q aparecen, en orden, en s.
function casa(q, s) { const m = q.length, n = s.length, T = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0)), R = Array(m).fill(false); for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) T[i][j] = q[i] === s[j] ? 1 + T[i + 1][j + 1] : Math.max(T[i + 1][j], T[i][j + 1]); let i = 0, j = 0; while (i < m && j < n) if (q[i] === s[j]) { R[i] = true; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; return R; }
const cuentaL = (k, ok) => { const x = S.pref.letras || {}, y = x[k] || [0, 0]; A.savePref({ letras: { ...x, [k]: [y[0] + (ok ? 1 : 0), Math.max(0, y[1] + (ok ? -.5 : 1))] } }); };
const GR = () => [['Suenan con «ei»', 'ahjk', 'La a inglesa se llama «ei». Es la que más se confunde con la e.'], ['Suenan con «i»', 'bcdegptv' + (uk() ? '' : 'z'), 'La e se llama «i». La g es «dyi» y la v, «vi», con los dientes en el labio.'], ['Empiezan por «e»', 'flmnsx' + (uk() ? 'z' : ''), 'Sin añadir una e al final: «ef», no «efe».'], ['Suenan con «ai»', 'iy', 'La i se llama «ai». La y, «uai».'], ['Suenan con «iu»', 'quw', 'La w es «double u»: u doble.'], ['Van solas', 'or', 'La o es «ou». La r es «ar», sin vibrar.']];
const CONF = ['aei', 'gj', 'bvp', 'cszx', 'kq', 'iy', 'uwq', 'hj', 'mn', 'dt', 'eag', 'ro'];
function Juego() {
  const saca = () => { const m = Object.entries(S.pref.letras || {}).filter(x => x[1][1] >= 1).map(x => x[0]), k = m.length && Math.random() < .5 ? m[Math.random() * m.length | 0] : baraja([...'abcdefghijklmnopqrstuvwxyz'])[0], c = [...new Set(CONF.filter(g => g.includes(k)).join(''))].filter(x => x !== k); return { k, ops: baraja([k, ...baraja(c), ...baraja([...'abcdefghijklmnopqrstuvwxyz'].filter(x => x !== k && !c.includes(x)))].slice(0, 4)) }; };
  const [q, setQ] = useState(null), [r, setR] = useState(''), [n, setN] = useState(0), [b, setB] = useState(0), nueva = k => { const x = saca(); setQ(x); setR(''); setN(k); if (S.pref.sonido) decir(dato(x.k)[0]); };
  if (!q || n > 10) return html`<section><h2>¿Qué letra es?</h2>${n > 10 && html`<p role="status"><b>${b} de 10.</b> ${b > 8 ? 'Las tienes.' : 'Las que fallas vuelven a salir más.'}</p>`}<p>Escucha el nombre y toca la letra. Diez rondas, con las que más se confunden.</p>${!S.pref.sonido && html`<p class="aviso">Activa el sonido en Ajustes para jugar.</p>`}<button class="negro" disabled=${!S.pref.sonido} onClick=${() => { setB(0); nueva(1); }}>${n > 10 ? 'Otra vez' : 'Empezar'}</button></section>`;
  return html`<section><h2>¿Qué letra es?</h2><${Barra} v=${n - 1} de=${10}/><button class="altavoz centro" aria-label="Oír otra vez" onClick=${() => decir(dato(q.k)[0])}><${Ico} n="voz"/></button><div class="ops-letra">${q.ops.map(x => html`<button key=${x} lang="en" class=${r ? x === q.k ? 'si' : x === r ? 'no' : '' : ''} disabled=${!!r} onClick=${() => { const ok = x === q.k; setR(x); cuentaL(q.k, ok); tono(ok ? 1 : 0); if (ok) { setB(b + 1); A.puntos(3); } }}>${x.toUpperCase()}</button>`)}</div>
    ${r && html`<p role="status" class=${r === q.k ? 'bien' : 'fallo'}>${r === q.k ? 'Correcto' : `Era la ${q.k.toUpperCase()}`}: ${q.k.toUpperCase()} se llama «${dato(q.k)[1]}»${r !== q.k ? `, y ${r.toUpperCase()}, «${dato(r)[1]}»` : ''}.</p><button class="negro" onClick=${() => nueva(n + 1)}>${n === 10 ? 'Ver resultado' : 'Siguiente'}</button>`}</section>`;
}
function Abecedario() {
  const [mio, setMio] = useState(''), floja = Object.entries(S.pref.letras || {}).filter(x => x[1][1] >= 1).map(x => x[0]);
  return html`<p>Toca cada letra para oírla. Van agrupadas por cómo suenan, que es como mejor se quedan.</p>${floja.length > 0 && html`<section><h2>Las que más confundes</h2><${Letras} w=${floja.join('').toUpperCase()}/></section>`}
    ${GR().map(([t, l, p]) => html`<section key=${t}><h2>${t}</h2><div class="letras">${[...l].map(c => html`<button key=${c} aria-label=${'Oír la letra ' + c} onClick=${() => decir(dato(c)[0])}><b lang="en">${c.toUpperCase()}</b><small>${dato(c)[1]}</small></button>`)}</div><p class="gris">${p}</p></section>`)}<${Juego}/>
    <section class="campos"><h2>Tu nombre, tu correo, una matrícula</h2><p>Lo que más te van a pedir que deletrees. No sale de este dispositivo.</p><label for="mio">Escríbelo</label><input id="mio" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" value=${mio} onInput=${e => setMio(e.target.value)}/>${mio.trim() && html`<${Letras} w=${mio.trim()} fono/><p class="gris">La segunda línea es el alfabeto de teléfono: «B as in Bravo».</p>`}</section>`;
}
function Deletrear() {
  const [m, setM] = useState('oye'), [de, setDe] = useState('nivel'), saca = o => { const n = S.perfil.current_level_num, vale = i => /^[a-z]{3,10}$/.test(ficha(i)?.p?.w || ''), G = Object.keys(S.rev).filter(i => i[0] === 'v' && S.rev[i].saved_deep && vale(i)), T = o === 'mias' && G.length ? G : ids.v().filter(i => vale(i) && Math.abs(NIV.indexOf(ficha(i).lv) + 1 - n) <= 1); return ficha(baraja(T)[0]).p; };
  const [p, setP] = useState(() => saca('nivel')), [t, setT] = useState(''), [r, setR] = useState(null), [d, setD] = useState(null), inp = useRef(), hay = Object.keys(S.rev).some(i => i[0] === 'v' && S.rev[i].saved_deep);
  const suelta = (x, k = m) => { if (!S.pref.sonido) return; k === 'oye' ? di(x.w, .7) : k === 'escribe' && decir(x.w); }, otra = (k = m, o = de) => { callar(); const x = saca(o); setM(k); setDe(o); setP(x); setT(''); setR(null); setD(null); suelta(x, k); };
  const ev = (x, voz) => { setR(x); tono(x.ok ? 1 : 0); [...p.w].forEach((c, i) => cuentaL(c, x.M[i])); if (x.ok) A.puntos(5); if (m === 'escribe') A.logAttempt({ card_id: 'v:' + p.w, mode: 'dicta', correct: x.ok, self_score: x.ok ? 3 : 1, user_input: t, expected: x.ok ? '' : p.w, error_type: x.ok ? '' : 'orto', response_ms: 8000 }); };
  return html`<${Seg} etiqueta="Ejercicio" ops=${[['oye', 'Oigo letras'], ['di', 'Deletreo'], ['escribe', 'Oigo palabra']]} valor=${m} cambia=${k => otra(k)}/>${hay && html`<${Seg} etiqueta="Palabras" ops=${[['nivel', 'De mi nivel'], ['mias', 'Guardadas']]} valor=${de} cambia=${o => otra(m, o)}/>`}
    ${!S.pref.sonido && m !== 'di' && html`<p class="aviso">Activa el sonido en Ajustes para este ejercicio.</p>`}
    <div class="sombra">${m === 'di' || r ? html`<p class="en" lang="en"><b>${p.w}</b></p>` : html`<button class="altavoz centro" aria-label="Escuchar" onClick=${() => suelta(p)}><${Ico} n="voz"/></button><p>${m === 'oye' ? 'Escucha las letras y escribe la palabra.' : 'Escucha la palabra y escríbela.'}</p>`}${m === 'di' && !r && html`<p>Dila letra a letra, con una pausa corta entre una y otra.</p>`}${(m === 'di' || r) && html`<${Trad} key=${p.w}><p>${p.es}</p><//>`}</div>
    ${!r && m !== 'di' && html`<form class="campos" onSubmit=${e => { e.preventDefault(); const s = t.trim().toLowerCase(); if (!s) return inp.current.focus(); ev({ ok: s === p.w, M: casa(p.w, s), s }); }}><label for="del">La palabra</label><input id="del" ref=${inp} type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value=${t} onInput=${e => setT(e.target.value)}/><button class="negro">Comprobar</button><button type="button" class="plano" onClick=${() => ev({ ok: false, M: [...p.w].map(() => false), s: '' })}>No la sé</button></form>`}
    ${!r && m === 'di' && html`<div class="campos"><${Micro} key=${p.w} listo=${a => ev(oyeLetras(p.w, a), true)} largo dice=${'deletreo ' + p.w} txt="Deletrear"/><${Trad} t="Ver cómo se dicen las letras"><${Letras} w=${p.w}/><//></div>`}
    ${r && html`<div role="status"><h2 class=${r.ok ? 'bien' : 'fallo'}>${r.ok ? 'Correcto' : r.s && r.M.filter(Boolean).length * 2 >= p.w.length ? 'Casi' : 'Se escribe así'}</h2>${!r.ok && r.s && html`<p>${m === 'di' ? 'Se ha oído' : 'Has escrito'}: <b lang="en">${r.s.toUpperCase().split('').join(' ')}</b></p>`}${r.junto && html`<p class="gris">El reconocimiento ha juntado las letras, así que no sé si has dicho alguna mal.</p>`}</div>${m === 'di' && html`<${MiVoz} t=${'deletreo ' + p.w} modelo=""/>`}<${Letras} w=${p.w} marca=${r.M}/>
      <div class="nota"><p><b>Y ahora, dila entera:</b> ${aprox(sonido(p.w))} <span class="gris">/${sonido(p.w)}/</span></p><div class="botones"><${Voz} t=${p.w} txt="Oír"/><${Micro} key=${'d' + p.w} listo=${a => { const ok = dicha(p.w, a); setD({ ok, t: a[0] }); tono(ok ? 1 : 0); }} txt="Decirla" fin="Parar" mini solo dice=${p.w}/></div>${d && html`<${MiVoz} t=${p.w}/>`}${d && html`<p role="status" class=${d.ok ? 'bien' : 'fallo'}>${d.ok ? 'Se entiende.' : `Se ha oído «${d.t}».`}</p>`}</div><button class="negro ancho" onClick=${() => otra()}>Otra palabra</button>`}`;
}
// letras | cómo suenan | ejemplos
const SON = `sh|Como al mandar callar, sin golpe de «ch».|shop,fish,shower
ch|Como la ch española. En palabras de origen griego suena k: school.|cheese,kitchen,school
th|Lengua entre los dientes: soplando (think) o con voz (this).|think,mother,bath
ph|Siempre f.|phone,photo,elephant
ck|Una k. La vocal de delante es corta.|back,ticket,clock
wh|Una u rápida: «uat». En who suena j.|what,white,who
qu|«ku»: la u siempre se oye.|quick,queen,question
kn, wr|La primera letra es muda.|knife,know,write
mb, lk|La b y la l no se oyen.|climb,thumb,walk
gh|Muda detrás de i. A veces es f: laugh.|night,light,laugh
ough|Cambia según la palabra: apréndelas una a una.|though,enough,thought
tion|«shan», sin acento.|station,information,question
ture|«cher», sin acento.|picture,nature,future
ee, ea|Una i larga: estira los labios.|meet,tea,sleep
oo|Una u: larga en food, corta en book.|food,book,moon
ai, ay|«ei».|rain,day,train
oa, ow|«ou». En now y down es «au».|boat,snow,now
ou|Casi siempre «au».|house,cloud,mouth
e final muda|No se oye, pero alarga la vocal de delante: not, note.|name,time,home
er, ir, ur|El mismo sonido en las tres: lengua hacia atrás, sin vibrar.|bird,nurse,teacher
c + e, i|Suena s.|city,ice,dance
g + e, i|Suele sonar «dy». No en get, give, girl.|giant,orange,bridge`.split('\n').map(l => l.split('|'));
function Sonidos() {
  return html`<p>El inglés no se lee letra a letra: se lee por grupos. Estos son los que más ayudan.</p>${SON.map(([g, p, w]) => { const W = w.split(','); return html`<div class="nota sonido" key=${g}><b lang="en">${g}</b><p>${p}</p><div class="botones">${W.map(x => html`<button key=${x} class="voz" onClick=${() => decir(x)}><span><b lang="en">${x}</b><small>${aprox(sonido(x))}</small></span></button>`)}</div><button class="plano izq" onClick=${() => practicar(W.filter(x => D.pal.get(x)?.es).flatMap(x => [...(puedeOir() ? [{ id: 'v:' + x, o: { modo: 'habla' } }] : []), { id: 'v:' + x, o: { modo: S.pref.sonido ? 'dicta' : 'letras' } }]), g)}>Practicar estas</button></div>`; })}`;
}
export function Deletreo({ id }) {
  const [v, setV] = useState(id || 'abc'); return html`<${Cab} t="Deletrear y pronunciar" sub="El nombre de cada letra, deletrear palabras y leer los sonidos." atras="inicio" clase="m-deletrear"/><${Seg} etiqueta="Apartado" ops=${[['abc', 'Abecedario'], ['palabras', 'Deletrear'], ['sonidos', 'Sonidos']]} valor=${v} cambia=${x => { callar(); setV(x); }}/>${v === 'abc' ? html`<${Abecedario}/>` : v === 'palabras' ? html`<${Deletrear}/>` : html`<${Sonidos}/>`}`;
}
