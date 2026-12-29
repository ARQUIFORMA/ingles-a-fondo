// Camino de los tiempos: uno cada vez, siempre con el mismo verbo, una pregunta para reconocerlo y una frase tuya. Cuatro días: hoy, +1, +3 y +7.
import { html, useState, useEffect, useRef, Ico, Voz, Cab, Barra, Sonido, Trad, ir, volver } from './ui.js';
import { S, A } from './almacen.js';
import { D, ids, baraja } from './datos.js';
import { VERBOS, PERSONAS, frase, tiempo } from './tiempos.js';
import { limpio } from './texto.js';
import { mira, GLOSA, busca } from './matiz.js';
import { corregir } from './corrector.js';
import { Tarjeta, anota } from './practica.js';
import { RONDAS, DIAS, hoyFin, cuando } from './domina.js';
import { mas } from './srs.js';
import { callar, decir, tono } from './voz.js';
// Orden de aprendizaje (los que más se usan primero): pregunta que lo distingue, palabras que lo delatan y qué contar en tu frase.
const C = {
  ps: ['¿Pasa siempre o normalmente?', 'every day, always, usually, never', 'algo que haces casi todos los días'],
  pc: ['¿Está pasando ahora mismo?', 'now, right now, at the moment', 'algo que estás haciendo ahora'],
  pas: ['¿Se acabó y puedes decir cuándo?', 'yesterday, last week, two days ago, in 2019', 'algo que hiciste ayer'],
  fg: ['¿Ya lo tenías pensado?', 'tonight, tomorrow, next week', 'algo que vas a hacer esta semana'],
  fw: ['¿Lo decides ahora, lo prometes o lo supones?', 'I think, probably, I promise', 'una promesa o algo que crees que pasará'],
  pac: ['¿Estaba a medias en ese momento?', 'while, when, at nine last night', 'qué estabas haciendo anoche a las nueve'],
  pp: ['¿Ha pasado, cuenta ahora y no dices cuándo?', 'ever, never, just, already, yet', 'algo que has hecho alguna vez en tu vida'],
  us: ['¿Era así antes y ya no?', 'back then, when I was a child', 'algo que hacías en tu infancia y ya no'],
  ppc: ['¿Empezó antes y sigue?', 'for two years, since May, all day', 'algo que llevas tiempo haciendo'],
  pap: ['¿Pasó antes que otra cosa del pasado?', 'before, already, by the time', 'algo que ya habías hecho antes de los 18 años'],
  papc: ['¿Cuánto llevaba pasando cuando ocurrió otra cosa?', 'for hours, since, when', 'cuánto llevabas haciendo algo cuando lo dejaste'],
  fc: ['¿Estará a medias a esa hora?', 'this time tomorrow, at ten tomorrow', 'qué estarás haciendo mañana a esta hora'],
  fp: ['¿Estará terminado antes de ese momento?', 'by Friday, by then', 'algo que habrás terminado antes del viernes'],
  fpc: ['¿Cuánto llevará pasando cuando llegue ese momento?', 'for ten years by then', 'cuánto tiempo llevarás haciendo algo a final de año']
};
export const ORDEN = Object.keys(C), est = T => S.pref.fijar?.['z:' + T];
export const empezados = () => ORDEN.filter(est);
// Lo que toca hoy: un repaso pendiente o, si el último ya se ha recordado dos días, un tiempo nuevo. Si no, nada: mañana.
export const deHoy = () => ORDEN.find(T => { const x = est(T); return x && x.r < RONDAS && x.t <= hoyFin(); }) || (ORDEN.some(T => est(T)?.r < 2) ? null : ORDEN.find(T => !est(T)) || null);
export const proximo = () => ORDEN.filter(T => est(T)?.r < RONDAS).sort((a, b) => est(a).t - est(b).t)[0];
export const Linea = ({ d }) => html`<svg class="linea" viewBox="0 0 100 26" role="img" aria-label="Línea de tiempo: pasado, ahora y futuro"><path d="M2 13h96" class="eje"/><path d="M50 5v16" class="hoy"/>
    ${d.s && html`<rect x=${d.s[0]} y="10" width=${d.s[1] - d.s[0]} height="6" rx="3" class=${d.tenue ? 'tenue' : 'tramo'}/>`}${d.r && html`<path d=${`M${d.r} 6v14`} class="ref"/>`}${(d.p || []).map(x => html`<circle key=${x} cx=${x} cy="13" r="2.8"/>`)}${d.flecha && html`<path d="M52 13h13" class="va"/>`}
    <text x="2" y="25">pasado</text><text x="50" y="25" text-anchor="middle">ahora</text><text x="98" y="25" text-anchor="end">futuro</text></svg>`;
const modelo = T => frase(tiempo(T), 'afi', PERSONAS[0], VERBOS.find(v => v.b === 'work'));
// Cada día pide un poco más: elegir y ordenar, transformar y, al final, escribir sin ayudas y mezclado con los que ya sabes.
export function ronda(T, r) {
  const v = ['work', 'play', 'cook'][r], t = (f, modo) => ({ id: `t:${T}-${f}`, o: { modo, v, prod: true } }), de = L => baraja(ids.x().filter(i => L.includes(D.elige[i.slice(2)].T))), a = de([T]), b = de(empezados().filter(x => x !== T)), x = (id, modo = 'elige') => id && { id, o: { modo } };
  const L = [[t('afi', 'elige'), x(a[0]), t('afi', 'ordena'), t('neg', 'ordena'), x(a[1] || b[0]), t('int', 'ordena'), t('afi', 'escribe')],
    [x(a[0]), t('afi', 'ordena'), x(b[0]), t('neg', 'cambia'), t('int', 'ordena'), x(b[1] || a[1]), t('afi', 'escribe')],
    [x(b[0]), t('afi', 'escribe'), x(a[0]), t('int', 'cambia'), x(b[1] || a[1]), t('neg', 'cambia')],
    [x(b[0]), x(a[0], 'hueco'), t('afi', 'escribe'), t('neg', 'escribe'), x(b[1] || a[1]), t('int', 'escribe')]][Math.min(3, r)].filter(Boolean);
  return L.map((c, i) => ({ ...c, o: { ...c.o, sinRepaso: L.slice(i + 1).some(y => y.id === c.id) } }));
}
// ¿Qué tiempo lleva una frase tuya? Mira cada parte por separado: «I was sleeping when you called».
const RE = { fpc: /\b(will|'ll|won't) have been [a-z]+ing\b/i, fp: /\b(will|'ll|won't) have (?!been [a-z]+ing)[a-z]+/i, fc: /\b(will|'ll|won't) be [a-z]+ing\b/i, us: /\bused to [a-z]+|\bdidn't use to [a-z]+/i };
export function tiempos(f) {
  f = f.replace(/’/g, "'"); const e = Object.keys(RE).filter(k => RE[k].test(f)); if (e.length) return e;
  return [...new Set([f, ...f.split(/,|\b(?:when|while|because|and|but|before|after|so|think|hope|promise|know|sure)\b/i)].map(x => mira(x)?.T).filter(Boolean))];
}
// Corrige la frase entera: reglas de la app y LanguageTool si está permitido. Sin él, avisa al menos de las palabras que no están en el diccionario.
async function repasa(f) {
  const x = await corregir(f, S.pref.linea !== false, S.perfil.primary_accent === 'UK'), todo = x.fuente === 'todo';
  return { bien: x.bien.trim(), todo, E: x.E.filter(e => limpio(e.m) !== limpio(e.b)), raras: todo ? [] : [...new Set(f.match(/[A-Za-z']+/g) || [])].filter(w => !busca(w).es) };
}
function Tuya({ T, sigue }) {
  const t = tiempo(T), previa = est(T)?.f, m = modelo(T), [f, setF] = useState(''), [r, setR] = useState(null), [esp, setEsp] = useState(false), ref = useRef(), ahora = useRef('');
  // Una frase guardada antes de que se corrigieran enteras: se arregla para no memorizar el fallo.
  useEffect(() => { if (previa && !est(T).c) repasa(previa).then(x => x.todo && A.fijar('z:' + T, { f: x.bien, c: 1 })); }, []);
  const guarda = () => { A.fijar('z:' + T, { f: r.bien, c: r.todo ? 1 : 0 }); decir(r.bien); sigue(); };
  const mirar = async ev => { ev.preventDefault(); if (esp) return; if (!f.trim()) return ref.current.focus(); ahora.current = f; setEsp(true); const x = await repasa(f.trim()); setEsp(false); if (ahora.current !== f) return; const a = tiempos(f), L = a.length ? a : tiempos(x.bien), ok = L.includes(T) || !!(previa && [f, x.bien].some(z => limpio(previa) === limpio(z))); tono(ok && !x.E.length && !x.raras.length ? 1 : 0); setR({ ...x, ok, L }); };
  return html`<div class="final tuya"><h2>${previa ? 'Tu frase, sin mirar' : 'Ahora, una frase tuya'}</h2><p>${previa ? html`¿Recuerdas la que escribiste en ${t.n.toLowerCase()}? Contaba ${C[T][2]}.` : html`Escribe en inglés <b>${C[T][2]}</b>. Lo que es verdad para ti se recuerda mejor que cualquier ejemplo.`}</p>
    <form onSubmit=${mirar}><label for="tuya">Tu frase en ${t.n.toLowerCase()}</label><input id="tuya" class="resp" ref=${ref} type="text" lang="en" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck=${false} value=${f} onInput=${x => { ahora.current = x.target.value; setF(x.target.value); setR(null); }}/>
      <details class="nota"><summary>${previa ? 'Ver mi frase' : 'Ver un modelo'}</summary><p lang="en"><b>${previa || m.en}</b></p><p class="formula">${t.f[0]}</p></details>
      ${r && html`<div role="status" class="nota"><b class=${r.ok ? 'bien' : 'fallo'}>${r.ok ? 'Sí, es ' + t.n.toLowerCase() : r.L.length ? 'Eso es ' + tiempo(r.L[0]).n.toLowerCase() : 'No reconozco el tiempo de esa frase'}</b>${!r.ok && html`<p>${r.L.length ? `${GLOSA[r.L[0]] ? 'Significa que ' + SIG[r.L[0]] + '. ' : ''}Aquí toca: ${t.f[0]}.` : `Empiézala con I, she, we… y usa: ${t.f[0]}.`}</p>`}
        ${r.E.map((e, k) => html`<p key=${k}><span lang="en"><del>${e.m}</del> <ins>${e.b.trim() || '(sobra)'}</ins></span>. ${e.p}</p>`)}${r.raras.length > 0 && html`<p>No encuentro en el diccionario: <b lang="en">${r.raras.join(', ')}</b>. Revisa cómo se escribe.</p>`}
        ${r.E.length > 0 && html`<p>Queda así: <b lang="en">${r.bien}</b></p>`}<p class="gris">${r.todo ? r.E.length ? '' : 'He revisado la frase entera y no veo fallos.' : 'El corrector completo no está disponible ahora: puede faltar algún fallo.'}</p></div>`}
      ${r?.ok ? html`<button type="button" class="negro ancho" onClick=${guarda}>${previa ? 'Seguir' : r.E.length ? 'Guardarla corregida' : 'Guardar mi frase'}</button>` : html`<button class="negro ancho" disabled=${esp}>${esp ? 'Corrigiendo…' : 'Comprobar'}</button>`}
      ${r && !r.ok && !r.L.length && html`<button type="button" class="plano" onClick=${guarda}>Está bien, guardarla</button>`}<button type="button" class="plano" onClick=${sigue}>${previa ? 'No me acuerdo, seguir' : 'Ahora no'}</button>${S.pref.linea !== false && html`<p class="gris">Para corregirla, la frase se envía a LanguageTool, un servicio externo. No pongas datos privados. Puedes desactivarlo en Escribir, «Corrección completa».</p>`}</form></div>`;
}
const SIG = { ps: 'pasa por costumbre', pc: 'está pasando ahora', pas: 'ocurrió y terminó', pac: 'estaba en marcha', pp: 'ha ocurrido y cuenta ahora', ppc: 'empezó antes y sigue', pap: 'ocurrió antes que otra cosa pasada', papc: 'llevaba un rato pasando', fw: 'lo prometes, lo supones o lo decides ahora', fg: 'ya lo tienes pensado' };
export function Camino({ id }) {
  const T = tiempo(id), [r0] = useState(() => { const r = est(id)?.r; return r > 0 && r < RONDAS ? r : 0; }), [fase, setFase] = useState('ver'), [cola, setCola] = useState([]), [i, setI] = useState(0), caja = useRef(); useEffect(() => callar, []);
  if (!T) return html`<main class="pagina"><div class="ancho-max"><${Cab} t="Tiempo no encontrado" atras="tiempos"/></div></main>`;
  const m = modelo(id), ant = empezados().filter(x => x !== id).at(-1) || (id === 'ps' ? '' : 'ps');
  const cierra = () => { const x = est(id) || { r: 0, t: 0 }; tono(2); A.puntos(30); if (x.r < RONDAS && x.t <= hoyFin()) { const r = Math.max(0, x.r) + 1; A.fijar('z:' + id, { r, t: r < RONDAS ? mas(Date.now(), DIAS[r - 1]) : 0 }); } setFase('fin'); };
  const tarjetas = () => { callar(); setCola(ronda(id, r0)); setI(0); setFase('cartas'); }, trasCartas = () => r0 ? cierra() : setFase('tuya');
  const evaluada = (e, res, n) => { const ok = res.ok === null ? n > 1 : !!res.ok; if (ok) A.puntos(e.mc ? 5 : 10); else if (cola.length < 16) { const q = [...cola]; q.splice(Math.min(q.length, i + 3), 0, cola[i]); setCola(q); } return anota(e, res, n); };
  const sigue = () => { caja.current?.scrollTo(0, 0); if (i + 1 >= cola.length) trasCartas(); else setI(i + 1); };
  const chuleta = html`<p class="preg">${C[id][0]}</p><${Linea} d=${T.dib}/><div class="sombra conoce"><p class="en grande-en" lang="en">${m.en}</p><p class="formula">${T.f[0]}</p><div class="botones"><${Voz} t=${m.en} txt="Escuchar"/></div><${Trad}><p>${m.es}</p><//></div>`;
  const empezar = html`<button class="negro ancho" onClick=${() => { if (!est(id)) A.fijar('z:' + id, { r: 0, t: 0 }); r0 ? (callar(), setFase('tuya')) : tarjetas(); }}>Empezar</button>`;
  if (fase === 'ver') return html`<main class="pagina"><div class="ancho-max"><header class="cab m-tiempos"><button class="redondo" aria-label="Volver" onClick=${volver}><${Ico} n="atras"/></button><h1>${T.n}</h1><p>${r0 ? `Día ${r0 + 1} de ${RONDAS}` : 'Una sola idea. Unos 4 minutos.'}</p></header>
    ${r0 ? html`<p class="preg">¿Cuándo se usa? Piénsalo antes de abrirlo.</p><details class="nota"><summary>Comprobar</summary>${chuleta}</details>` : html`<p>Usa este tiempo cuando la respuesta a esta pregunta sea sí:</p>${chuleta}${empezar}
      <p><b>Palabras que lo delatan:</b> <span lang="en">${C[id][1]}</span></p>${ant && html`<section><h2>Mismo verbo, otro momento</h2><div class="lista">${[ant, id].map(x => html`<button key=${x} onClick=${() => decir(modelo(x).en)}><span><b class="en" lang="en">${modelo(x).en}</b><small>${C[x][0]}</small></span><${Ico} n="voz"/></button>`)}</div></section>`}<div class="nota"><b>Ojo</b><p>${T.ojo}</p></div>`}
    ${!!r0 && empezar}${!r0 && html`<button class="plano" onClick=${() => { A.fijar('z:' + id, { r: RONDAS, t: 0 }); ir('tiempos'); }}>Este ya lo domino</button>`}</div></main>`;
  const x = est(id) || { r: 0 }, n = deHoy();
  return html`<div class="practica" ref=${caja}><header><button class="redondo" aria-label="Salir" onClick=${volver}><${Ico} n="x"/></button><div><span>${T.n}</span><${Barra} v=${fase === 'fin' ? 1 : fase === 'tuya' ? r0 ? 0 : .95 : i / cola.length} de=${1}/></div><${Sonido}/></header>
    ${fase === 'cartas' ? html`<${Tarjeta} key=${i} item=${cola[i]} feed evaluada=${evaluada} siguiente=${sigue} salta=${sigue} sabida=${sigue}/>` : fase === 'tuya' ? html`<${Tuya} T=${id} sigue=${r0 ? tarjetas : cierra}/>`
      : html`<div class="final"><h2>${x.r < RONDAS ? 'Hecho por hoy' : T.n + ', fijado'}</h2><div class="rondas" role="img" aria-label=${`Día ${x.r} de ${RONDAS}`}>${Array.from({ length: RONDAS }, (_, k) => html`<i class=${k < x.r ? 'si' : ''}></i>`)}</div>${x.f && html`<p class="en" lang="en"><b>${x.f}</b></p>`}<p>${x.r < RONDAS ? `Quédate con la pregunta: ${C[id][0]} Vuelve ${cuando(x.t)}, que es lo que hace que se quede.` : 'Lo has recordado cuatro días distintos. Seguirá saliendo mezclado con los demás.'}</p>
        <button class="negro" onClick=${volver}>Terminar</button>${n && n !== id && html`<button class="plano" onClick=${() => ir('camino-' + n)}>Seguir con ${tiempo(n).n.toLowerCase()}</button>`}</div>`}</div>`;
}
// Tarjeta de entrada en «Tiempos verbales».
export function TuTiempo() {
  const T = deHoy(), p = proximo(), h = ORDEN.filter(x => est(x)?.r >= RONDAS).length, r = T && est(T)?.r || 0;
  return html`<section class="nota tu-tiempo"><h2>${T ? tiempo(T).n : p ? 'Por hoy, hecho' : 'Los 14, fijados'}</h2><p>${T ? r ? `Toca recordarlo: día ${r + 1} de ${RONDAS}.` : 'Un solo tiempo, siempre con el mismo verbo y con una frase tuya. Cuatro ratos de 4 minutos en días distintos.' : p ? `Vuelve ${cuando(est(p).t)} a por ${tiempo(p).n.toLowerCase()}. Dejar pasar el tiempo es parte del método.` : 'Mézclalos de vez en cuando para no perderlos.'}</p>
    ${T && html`<button class="negro ancho" onClick=${() => ir('camino-' + T)}>${r ? 'Recordarlo ahora' : 'Empezar'}</button>`}${h > 0 && html`<p class="gris">${h} de ${ORDEN.length} fijados</p>`}</section>`;
}
