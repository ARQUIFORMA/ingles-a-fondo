// Entrada, inicio y materias.
import { Resumen } from './avance.js';
import { Hoy } from './sorpresa.js';
import { html, useState, useEffect, useRef, Ico, Voz, Elige, Seg, Cab, Barra, Hoja, ir, practicar, Sonido, Foto, avisar, Tema as Claro, ve } from './ui.js';
import { S, A, adulto, emo } from './almacen.js';
import { D, ids, NIV, PILARES, sesion, aleatoria, vencidas } from './datos.js';
import { dominada, diaDe } from './srs.js';
import { errores } from './errores.js';
import { TIEMPOS, VERBOS, PERSONAS, FORMAS, frase, tiempo } from './tiempos.js';
import { decir, suena, callar, oir, conMicro } from './voz.js';
import { compara } from './oido.js';
import { Partes } from './practica.js';
import {} from './texto.js';
import { Plan } from './plan.js';
export const nivel = () => NIV[S.perfil.current_level_num - 1];
export const opNiv = todos => [...(todos ? [['', 'Todos']] : []), ...D.niveles.map(n => [n.level_code, n.level_code, n.title_es])];
const cuenta = l => [l.filter(i => S.rev[i]?.reps).length, l.length];

export function hoy() { const h = diaDe(Date.now()), L = S.log.filter(a => diaDe(Date.parse(a.created_at)) === h); return { L, min: Math.round(L.reduce((s, a) => s + Math.min(6e4, a.response_ms) + 5000, 0) / 6e4) }; }
const GRUPOS = [['Estudiar', ['vocabulario', 'fijar', 'tiempos', 'irregulares', 'frases', 'calle']], ['Producir', ['charlas', 'escribir', 'hablar', 'tarjetas']], ['Escuchar y leer', ['leer', 'deletrear', 'escucha', 'historias']], ['A tu ritmo', ['reloj', 'listas']]];
export function Inicio() {
  const due = vencidas(S.rev), n = nivel(), pend = errores().pend, p = S.perfil;
  const M = [['vocabulario', 'Vocabulario', '🍎', 'Por tema y nivel'], ['tarjetas', 'Tarjetas a medida', '🎴', 'Tú decides qué ves'], ['tiempos', 'Tiempos verbales', '⏳', 'Presente, pasado, futuro'], ['irregulares', 'Verbos irregulares', '🔀', 'Go, went, gone'], ['charlas', 'Conversaciones', '💬', 'Hotel, trabajo, médico'], ['fijar', 'Fijar palabras', '📌', 'Una, hasta que salga sola'], ['deletrear', 'Deletrear y pronunciar', '🔤', 'Letras y sonidos'], ['leer', 'Leer en voz alta', '📚', 'Textos y libros cortos'], ['escribir', 'Escribir', '✍️', 'Textos corregidos'], ['hablar', 'Hablar', '🎤', 'Pronunciación'], ['calle', 'Inglés de la calle', '🛹', 'Gonna, mate, my bad'], ['reloj', 'Contrarreloj', '⏱️', 'Marca: ' + (p.best_rush || 0)], ['frases', 'Frases y trampas', '🪤', 'Lo que calcamos'], ['escucha', 'Escucha', '👂', 'Eco y sonidos'], ['historias', 'Historias', '📖', 'Con final'], ['listas', 'Mis listas', '⭐', S.listas.length === 1 ? '1 lista' : S.listas.length + ' listas']];
  return html`<header class="hola"><div class="tit"><h1>${emo(p.emoji)}${p.display_name}</h1><div class="iconos"><${Claro}/><${Sonido}/><button class="redondo" aria-label="Ajustes" onClick=${() => ir('ajustes')}><${Ico} n="rueda"/></button></div></div><p>Nivel ${n}, ${(p.xp || 0).toLocaleString('es')} puntos${p.streak_days > 1 ? `, ${p.streak_days} días seguidos` : ''}</p>
      <button class="grande" onClick=${() => ir('feed')}>${!adulto() && html`<span aria-hidden="true">🔥</span>`}<b>Para ti</b><small>Desliza y aprende sin parar</small></button>
      <div class="dos">${due.length > 0 && html`<button class="blanco" onClick=${() => practicar(due.slice(0, 20), 'Repaso de hoy')}>Repasar (${due.length})</button>`}<button class="blanco" onClick=${() => practicar(aleatoria(S.rev, n), 'Aleatorio')}>Aleatorio</button></div></header>
    ${!p.placed && html`<button class="nota ancho prueba-ya" onClick=${() => ir('prueba')}><b>Descubre tu nivel</b><p>Una prueba de 3 minutos para que salga lo que te toca.</p></button>`}
    <${Resumen}/><${Plan}/><${Hoy}/>${pend.length > 0 && html`<button class="blanco" onClick=${() => ir('errores')}>Tienes ${pend.length} ${pend.length === 1 ? 'error' : 'errores'} por superar</button>`}
    ${adulto() ? GRUPOS.map(([g, l]) => html`<section key=${g}><h2>${g}</h2><div class="lista materias">${l.map(k => M.find(m => m[0] === k)).map(([a, t, e, d]) => html`<button key=${a} onClick=${() => ir(a)}><span><b>${t}</b><small>${d}</small></span><${Ico} n="sigue"/></button>`)}</div></section>`)
      : html`<h2>Elige materia</h2><div class="mats">${M.map(([a, t, e, d]) => html`<button key=${a} class=${'mat m-' + a} onClick=${() => ir(a)}><span aria-hidden="true">${e}</span><b>${t}</b><small>${d}</small></button>`)}</div>`}`;
}
export function Vocabulario() {
  const [l, setL] = useState(S.pref.nivel || ''), pon = v => { setL(v); A.savePref({ nivel: v }); };
  return html`<${Cab} t="Vocabulario" atras="inicio" clase="m-vocabulario"/><div class="fila"><${Elige} id="vn" etiqueta="Nivel" valor=${l} ops=${opNiv(1)} cambia=${pon}/><button class="negro" onClick=${() => practicar(sesion(ids.v('', l), S.rev), l ? 'Vocabulario ' + l : 'Vocabulario')}>Mezclar temas</button></div>
    <div class="temas">${D.temas.map(t => { const x = ids.v(t.id, l); if (!x.length) return null; const c = cuenta(x); return html`<button key=${t.id} onClick=${() => ir('tema-' + t.id)}>${adulto() ? html`<${Foto} p=${t.w.map(w => D.pal.get(w)).find(p => p.foto) || { w: t.n }} mini/>` : html`<span aria-hidden="true">${t.e}</span>`}<b>${t.n}</b><small>${c[0]} de ${c[1]}</small></button>`; })}</div>`;
}
export function Tema({ id }) {
  const t = D.temas.find(x => x.id === id), [l, setL] = useState(S.pref.nivel || ''), [vuelta, setV] = useState({}); if (!t) return html`<${Cab} t="Tema no encontrado" atras="vocabulario"/>`;
  const x = ids.v(id, l);
  return html`<${Cab} t=${t.n} atras="vocabulario" clase="m-vocabulario"/><div class="fila"><${Elige} id="tn" etiqueta="Nivel" valor=${l} ops=${opNiv(1)} cambia=${setL}/><button class="negro" onClick=${() => practicar(sesion(x, S.rev), t.n)}>Practicar</button></div>
    ${x.length ? html`<p class="gris">Toca una tarjeta para oírla y ver la traducción.</p><div class="cartas">${x.map(i => { const p = D.pal.get(i.slice(2)), v = vuelta[p.w]; return html`<button key=${i} class=${(v ? 'vuelta ' : '') + (dominada(S.rev[i]) ? 'dom' : '')} onClick=${() => { suena(p.w); setV({ ...vuelta, [p.w]: !v }); }}><${Foto} p=${p} mini/><b lang="en">${p.w}</b><small>${v ? p.es : S.rev[i]?.known ? 'La sabes' : p.lv}</small></button>`; })}</div>`
      : html`<p>No hay palabras ${l} en este tema. Elige otro nivel.</p>`}`;
}
const GR = [['Presente', 'Presente'], ['Pasado', 'Pasado'], ['Futuro', 'Futuro']];
function Linea({ d }) {
  return html`<svg class="linea" viewBox="0 0 100 26" role="img" aria-label="Línea de tiempo: pasado, ahora y futuro"><path d="M2 13h96" class="eje"/><path d="M50 5v16" class="hoy"/>
    ${d.s && html`<rect x=${d.s[0]} y="10" width=${d.s[1] - d.s[0]} height="6" rx="3" class=${d.tenue ? 'tenue' : 'tramo'}/>`}${d.r && html`<path d=${`M${d.r} 6v14`} class="ref"/>`}${(d.p || []).map(x => html`<circle key=${x} cx=${x} cy="13" r="2.8"/>`)}${d.flecha && html`<path d="M52 13h13" class="va"/>`}
    <text x="2" y="25">pasado</text><text x="50" y="25" text-anchor="middle">ahora</text><text x="98" y="25" text-anchor="end">futuro</text></svg>`;
}
export function Tiempos() {
  return html`<${Cab} t="Tiempos verbales" atras="inicio" clase="m-tiempos"/><button class="negro ancho" onClick=${() => practicar(sesion(ids.t('', nivel()), S.rev), 'Tiempos mezclados')}>Mezclar los de mi nivel (${nivel()})</button><button class="blanco" onClick=${() => practicar(sesion(ids.x(nivel()), S.rev, 8), 'Elegir el tiempo')}>Elegir el tiempo correcto</button>
    ${GR.map(([g]) => html`<section key=${g}><div class="tit"><h2>${g}</h2><button class="plano" onClick=${() => practicar(sesion(ids.t(g), S.rev), g)}>Practicar ${g.toLowerCase()}</button></div>
      <div class="lista">${TIEMPOS.filter(t => t.g === g).map(t => { const c = cuenta(ids.t(t.id)); return html`<button key=${t.id} onClick=${() => ir('tiempo-' + t.id)}><span><b>${t.n}</b><small lang="en">${frase(t, 'afi', PERSONAS[3], VERBOS[0], false).en}</small></span><small>${t.l}, ${c[0]}/3</small></button>`; })}</div></section>`)}`;
}
export function Tiempo({ id }) {
  const T = tiempo(id), [f, setF] = useState('afi'), [v, setV] = useState(VERBOS[0].b), [toca, setToca] = useState(''); if (!T) return html`<${Cab} t="Tiempo no encontrado" atras="tiempos"/>`;
  const vb = VERBOS.find(x => x.b === v), k = Object.keys(FORMAS).indexOf(f);
  return html`<${Cab} t=${T.n} sub=${T.i + ', nivel ' + T.l} atras="tiempos" clase="m-tiempos"/><${Linea} d=${T.dib}/><p>${T.uso}</p>
    <${Seg} etiqueta="Forma" ops=${Object.entries(FORMAS)} valor=${f} cambia=${setF}/><p class="formula">${T.f[k]}</p>
    <${Elige} id="verbo" etiqueta="Verbo" valor=${v} ops=${VERBOS.map(x => [x.b, emo(x.em) + x.b + ' ' + x.o, x.inf + ' ' + x.oe])} cambia=${setV}/>
    <div class="lista">${PERSONAS.map(p => { const x = frase(T, f, p, vb); return html`<button key=${p[0]} onClick=${() => { setToca(x.en); decir(x.en); }}><span><b class="en" lang="en">${x.en}</b>${(ve() || toca === x.en) && html`<small>${x.es}</small>`}</span><${Ico} n="voz"/></button>`; })}</div>
    <div class="nota"><b>Ojo</b><p>${T.ojo}</p></div><button class="negro ancho pega" onClick=${() => practicar([...ids.t(id), ...ids.t(id)], T.n)}>Practicar este tiempo</button>`;
}
export function Irregulares() {
  const [todos, setT] = useState(false), [toca, setToca] = useState(''), l = Object.values(D.irr).filter(v => todos || !v.extra), vis = ids.i().filter(i => S.rev[i]?.reps && !S.rev[i].known), nue = ids.i().filter(i => !S.rev[i]?.reps && !S.rev[i]?.known), k = Math.min(5, nue.length);
  return html`<${Cab} t="Verbos irregulares" atras="inicio" clase="m-irregulares"/>${k > 0 && html`<button class="negro ancho" onClick=${() => practicar(sesion(nue, S.rev), 'Verbos nuevos')}>Aprender ${k === 1 ? '1 verbo nuevo' : k + ' verbos nuevos'}</button><p class="gris">Primero los ves y los oyes, luego eliges la forma, la montas con letras y al final la escribes.</p>`}${vis.length > 0 && html`<button class=${(k ? 'blanco' : 'negro') + ' ancho'} onClick=${() => practicar(sesion(vis, S.rev), 'Verbos irregulares')}>Repasar ${Math.min(10, vis.length)}</button>`}<p class="gris">Toca un verbo para oírlo y ver qué significa.</p>
    <table><thead><tr><th>Base</th><th>Pasado</th><th>Participio</th></tr></thead><tbody>${l.map(v => html`<tr key=${v.b} onClick=${() => { setToca(v.b); decir([v.b, v.pas, v.par].join(', ').replace(/\//g, ' or ')); }}><td lang="en"><b>${v.b}</b>${(ve() || toca === v.b) && html`<small lang="es">${v.es}</small>`}</td><td lang="en">${v.pas.replace('/', ' / ')}${(ve() || toca === v.b) && html`<small lang="es">${v.esPas}</small>`}</td><td lang="en">${v.par.replace('/', ' / ')}${(ve() || toca === v.b) && html`<small lang="es">${v.esPar}</small>`}</td></tr>`)}</tbody></table>
    <button class="plano" onClick=${() => setT(!todos)}>${todos ? 'Ver solo los esenciales' : 'Ver también los menos frecuentes'}</button>`;
}
export function Frases() {
  const [l, setL] = useState(''), [p, setP] = useState(''), [r, setR] = useState(''), [ab, setAb] = useState(''), x = ids.f(l, p, r);
  return html`<${Cab} t="Frases y trampas" atras="inicio" clase="m-frases"/><div class="tres"><${Elige} id="fn" etiqueta="Nivel" valor=${l} ops=${opNiv(1)} cambia=${setL}/><${Elige} id="fp" etiqueta="Pilar" valor=${p} ops=${[['', 'Todos'], ...PILARES.slice(1).map((t, i) => [String(i + 1), t])]} cambia=${setP}/><${Elige} id="fr" etiqueta="Registro" valor=${r} ops=${[['', 'Todos'], ['formal', 'Formal'], ['neutro', 'Neutro'], ['coloquial', 'Coloquial']]} cambia=${setR}/></div>
    ${x.length ? html`<button class="negro ancho" onClick=${() => practicar(sesion(x, S.rev), 'Frases y trampas')}>Practicar ${Math.min(10, x.length)}</button>
    <div class="lista">${x.map(i => { const u = D.frases.find(z => z.id === i.slice(2)), [mal, por] = u.trap.split('|'), o = ab === i; return html`<div key=${i}><button aria-expanded=${o} onClick=${() => setAb(o ? '' : i)}><span><b class="en" lang="en">${u.chunk}</b>${ve() && html`<small>${u.es}</small>`}</span><small>${u.level}</small></button>
      ${o && html`<div class="abierto"><dl><dt>En español</dt><dd>${u.es}</dd><dt>Lo que suele salir</dt><dd class="mal" lang="en">${mal}</dd><dt>Natural</dt><dd class="en" lang="en"><b>${u.en}</b> <${Voz} t=${u.en}/></dd><dt>Más formal</dt><dd lang="en">${u.formal}</dd><dt>Más coloquial</dt><dd lang="en">${u.colo}</dd></dl><p>${por}</p><p>${u.nota}</p></div>`}</div>`; })}</div>` : html`<p>Ninguna frase cumple los tres filtros. Quita alguno.</p>`}`;
}
export function Escucha() {
  const fr = D.frases, [i, setI] = useState(() => Math.random() * fr.length | 0), [st, setSt] = useState(''), [res, setRes] = useState(null), tm = useRef(), u = fr[i], [en, son] = u.link.split('|');
  useEffect(() => () => { clearInterval(tm.current); callar(); }, []);
  const sombra = async () => {
    setRes(null); const t0 = Date.now(); setSt('Escucha'); await decir(u.en); let q = Math.max(3, Math.ceil((Date.now() - t0) / 1000) + 1); setSt('Repite: ' + q); clearInterval(tm.current);
    tm.current = setInterval(() => { q--; if (q > 0) setSt('Repite: ' + q); else { clearInterval(tm.current); setSt('eval'); } }, 1000);
    if (conMicro()) oir(L => { clearInterval(tm.current); setRes(compara(u.en, L)); setSt('eval'); }, () => { });
  };
  const eva = n => { A.logAttempt({ card_id: 'f:' + u.id, mode: 'sombra', correct: n > 1, self_score: n, user_input: res?.t || '', response_ms: 8000 }); setSt(''); setRes(null); if (n > 1) setI((i + 1) % fr.length); };
  return html`<${Cab} t="Escucha y pronunciación" atras="inicio" clase="m-escucha"/>
    <section><h2>Repite como un eco</h2><p class="gris">Escucha, repite encima copiando el ritmo y evalúate.</p><div class="sombra"><p class="enlace en" lang="en">${en || u.en}</p><p>${son}</p>
      ${res && html`<${Partes} p=${res.partes}/>`}
      ${st === 'eval' ? html`<div class="notas quieta"><p>¿Cómo ha sonado?</p><div>${[[1, 'Lejos'], [2, 'Regular'], [3, 'Cerca']].map(([n, t]) => html`<button key=${n} onClick=${() => eva(n)}>${t}</button>`)}</div></div>` : st ? html`<p class="cuenta" role="status">${st}</p>` : html`<div class="dos"><button class="negro" onClick=${sombra}>Empezar</button><button class="blanco" onClick=${() => setI((i + 1) % fr.length)}>Otra frase</button></div>`}</div>
      <${Seg} etiqueta="Velocidad" ops=${[.65, .85, 1, 1.2].map(r => [r, r + 'x'])} valor=${S.pref.ritmo} cambia=${v => A.savePref({ ritmo: v })}/></section>
    <section><div class="tit"><h2>Sonidos que se confunden</h2></div><button class="negro ancho" onClick=${() => practicar(sesion(ids.p(), S.rev), 'Pares de sonidos')}>Entrenar el oído</button>
      <div class="lista">${D.pares.map(q => html`<div key=${q.a + q.b} class="par"><div class="dos"><${Voz} t=${q.a} txt=${q.a}/><${Voz} t=${q.b} txt=${q.b}/></div><small>${q.n}</small></div>`)}</div></section>`;
}
