// Entrada, inicio y materias.
import { html, useState, useEffect, useRef, Ico, Voz, Elige, Seg, Cab, Barra, Hoja, ir, practicar } from './ui.js';
import { S, A } from './almacen.js';
import { D, ids, NIV, PILARES, sesion, aleatoria, vencidas } from './datos.js';
import { dominada } from './srs.js';
import { TIEMPOS, VERBOS, PERSONAS, FORMAS, frase, tiempo } from './tiempos.js';
import { decir, callar, oir, puedeOir } from './voz.js';
import { Partes } from './practica.js';
import { difer } from './texto.js';
export const nivel = () => NIV[S.perfil.current_level_num - 1];
export const opNiv = todos => [...(todos ? [['', 'Todos']] : []), ...D.niveles.map(n => [n.level_code, n.level_code, n.title_es])];
const cuenta = l => [l.filter(i => S.rev[i]?.reps).length, l.length];

export function Entrada() {
  const [n, setN] = useState(S.perfil.display_name || 'Arquiforma'), [l, setL] = useState(nivel());
  return html`<main class="entrada"><div class="portada" aria-hidden="true"><span>☕</span><span>🏠</span><span>✈️</span><span>🐘</span><span>🎸</span><span>🌧️</span></div>
    <form onSubmit=${e => { e.preventDefault(); A.savePerfil({ display_name: n.trim() || 'Arquiforma', current_level_num: NIV.indexOf(l) + 1 }); A.entrar(true); ir('inicio'); }}>
      <h1>Tu inglés</h1><label for="usuario">Usuario</label><input id="usuario" type="text" autocomplete="username" value=${n} onInput=${e => setN(e.target.value)}/>
      <${Elige} id="nivel" etiqueta="Tu nivel" valor=${l} ops=${opNiv()} cambia=${setL}/><button class="negro">Entrar</button>
      <p class="gris">Tu perfil vive en este dispositivo, por eso no hace falta contraseña.</p></form></main>`;
}
export function Inicio() {
  const due = vencidas(S.rev), n = nivel();
  const M = [['vocabulario', 'Vocabulario', '🍎', ids.v()], ['tiempos', 'Tiempos verbales', '⏳', ids.t()], ['irregulares', 'Verbos irregulares', '🔀', ids.i()], ['frases', 'Frases y trampas', '💬', ids.f()], ['escucha', 'Escucha y pronunciación', '👂', ids.p()], ['listas', 'Mis listas', '⭐', null]];
  return html`<header class="hola"><h1>Hola, ${S.perfil.display_name}</h1><p>${due.length ? due.length === 1 ? 'Tienes 1 repaso para hoy.' : `Tienes ${due.length} repasos para hoy.` : 'Sin repasos pendientes. Buen momento para algo nuevo.'}</p>
      <div class="dos">${due.length > 0 && html`<button class="negro" onClick=${() => practicar(due.slice(0, 20), 'Repaso de hoy')}>Repasar</button>`}<button class=${due.length ? 'blanco' : 'negro'} onClick=${() => practicar(aleatoria(S.rev, n), 'Aleatorio')}>Aleatorio</button></div></header>
    <h2>Elige materia</h2><div class="mats">${M.map(([h, t, e, l]) => { const c = l && cuenta(l); return html`<button key=${h} class=${'mat m-' + h} onClick=${() => ir(h)}><span aria-hidden="true">${e}</span><b>${t}</b><small>${c ? `${c[0]} de ${c[1]}` : S.listas.length === 1 ? '1 lista' : S.listas.length + ' listas'}</small></button>`; })}</div>`;
}
export function Vocabulario() {
  const [l, setL] = useState(S.pref.nivel || ''), pon = v => { setL(v); A.savePref({ nivel: v }); };
  return html`<${Cab} t="Vocabulario" atras="inicio" clase="m-vocabulario"/><div class="fila"><${Elige} id="vn" etiqueta="Nivel" valor=${l} ops=${opNiv(1)} cambia=${pon}/><button class="negro" onClick=${() => practicar(sesion(ids.v('', l), S.rev), l ? 'Vocabulario ' + l : 'Vocabulario')}>Mezclar temas</button></div>
    <div class="temas">${D.temas.map(t => { const x = ids.v(t.id, l); if (!x.length) return null; const c = cuenta(x); return html`<button key=${t.id} onClick=${() => ir('tema-' + t.id)}><span aria-hidden="true">${t.e}</span><b>${t.n}</b><small>${c[0]} de ${c[1]}</small></button>`; })}</div>`;
}
export function Tema({ id }) {
  const t = D.temas.find(x => x.id === id), [l, setL] = useState(S.pref.nivel || ''), [vuelta, setV] = useState({}); if (!t) return html`<${Cab} t="Tema no encontrado" atras="vocabulario"/>`;
  const x = ids.v(id, l);
  return html`<${Cab} t=${t.n} atras="vocabulario" clase="m-vocabulario"/><div class="fila"><${Elige} id="tn" etiqueta="Nivel" valor=${l} ops=${opNiv(1)} cambia=${setL}/><button class="negro" onClick=${() => practicar(sesion(x, S.rev), t.n)}>Practicar</button></div>
    ${x.length ? html`<p class="gris">Toca una tarjeta para oírla y ver la traducción.</p><div class="cartas">${x.map(i => { const p = D.pal.get(i.slice(2)), v = vuelta[p.w]; return html`<button key=${i} class=${(v ? 'vuelta ' : '') + (dominada(S.rev[i]) ? 'dom' : '')} onClick=${() => { decir(p.w); setV({ ...vuelta, [p.w]: !v }); }}><span aria-hidden="true">${p.em || p.w[0].toUpperCase()}</span><b lang="en">${p.w}</b><small>${v ? p.es : p.lv}</small></button>`; })}</div>`
      : html`<p>No hay palabras ${l} en este tema. Elige otro nivel.</p>`}`;
}
const GR = [['Presente', 'Presente'], ['Pasado', 'Pasado'], ['Futuro', 'Futuro']];
function Linea({ d }) {
  return html`<svg class="linea" viewBox="0 0 100 26" role="img" aria-label="Línea de tiempo: pasado, ahora y futuro"><path d="M2 13h96" class="eje"/><path d="M50 5v16" class="hoy"/>
    ${d.s && html`<rect x=${d.s[0]} y="10" width=${d.s[1] - d.s[0]} height="6" rx="3" class=${d.tenue ? 'tenue' : 'tramo'}/>`}${d.r && html`<path d=${`M${d.r} 6v14`} class="ref"/>`}${(d.p || []).map(x => html`<circle key=${x} cx=${x} cy="13" r="2.8"/>`)}${d.flecha && html`<path d="M52 13h13" class="va"/>`}
    <text x="2" y="25">pasado</text><text x="50" y="25" text-anchor="middle">ahora</text><text x="98" y="25" text-anchor="end">futuro</text></svg>`;
}
export function Tiempos() {
  return html`<${Cab} t="Tiempos verbales" atras="inicio" clase="m-tiempos"/><button class="negro ancho" onClick=${() => practicar(sesion(ids.t('', nivel()), S.rev), 'Tiempos mezclados')}>Mezclar los de mi nivel (${nivel()})</button>
    ${GR.map(([g]) => html`<section key=${g}><div class="tit"><h2>${g}</h2><button class="plano" onClick=${() => practicar(sesion(ids.t(g), S.rev), g)}>Practicar ${g.toLowerCase()}</button></div>
      <div class="lista">${TIEMPOS.filter(t => t.g === g).map(t => { const c = cuenta(ids.t(t.id)); return html`<button key=${t.id} onClick=${() => ir('tiempo-' + t.id)}><span><b>${t.n}</b><small lang="en">${frase(t, 'afi', PERSONAS[3], VERBOS[0], false).en}</small></span><small>${t.l}, ${c[0]}/3</small></button>`; })}</div></section>`)}`;
}
export function Tiempo({ id }) {
  const T = tiempo(id), [f, setF] = useState('afi'), [v, setV] = useState(VERBOS[0].b); if (!T) return html`<${Cab} t="Tiempo no encontrado" atras="tiempos"/>`;
  const vb = VERBOS.find(x => x.b === v), k = Object.keys(FORMAS).indexOf(f);
  return html`<${Cab} t=${T.n} sub=${T.i + ', nivel ' + T.l} atras="tiempos" clase="m-tiempos"/><${Linea} d=${T.dib}/><p>${T.uso}</p>
    <${Seg} etiqueta="Forma" ops=${Object.entries(FORMAS)} valor=${f} cambia=${setF}/><p class="formula">${T.f[k]}</p>
    <${Elige} id="verbo" etiqueta="Verbo" valor=${v} ops=${VERBOS.map(x => [x.b, x.em + ' ' + x.b + ' ' + x.o, x.inf + ' ' + x.oe])} cambia=${setV}/>
    <div class="lista">${PERSONAS.map(p => { const x = frase(T, f, p, vb); return html`<button key=${p[0]} onClick=${() => decir(x.en)}><span><b class="en" lang="en">${x.en}</b><small>${x.es}</small></span><${Ico} n="voz"/></button>`; })}</div>
    <div class="nota"><b>Ojo</b><p>${T.ojo}</p></div><button class="negro ancho pega" onClick=${() => practicar([...ids.t(id), ...ids.t(id)], T.n)}>Practicar este tiempo</button>`;
}
export function Irregulares() {
  const [todos, setT] = useState(false), l = Object.values(D.irr).filter(v => todos || !v.extra);
  return html`<${Cab} t="Verbos irregulares" atras="inicio" clase="m-irregulares"/><button class="negro ancho" onClick=${() => practicar(sesion(ids.i(), S.rev), 'Verbos irregulares')}>Practicar 10</button>
    <table><thead><tr><th>Base</th><th>Pasado</th><th>Participio</th></tr></thead><tbody>${l.map(v => html`<tr key=${v.b} onClick=${() => decir([v.b, v.pas, v.par].join(', ').replace(/\//g, ' or '))}><td lang="en"><b>${v.b}</b><small lang="es">${v.es}</small></td><td lang="en">${v.pas.replace('/', ' / ')}</td><td lang="en">${v.par.replace('/', ' / ')}</td></tr>`)}</tbody></table>
    <button class="plano" onClick=${() => setT(!todos)}>${todos ? 'Ver solo los esenciales' : 'Ver también los menos frecuentes'}</button>`;
}
export function Frases() {
  const [l, setL] = useState(''), [p, setP] = useState(''), [r, setR] = useState(''), [ab, setAb] = useState(''), x = ids.f(l, p, r);
  return html`<${Cab} t="Frases y trampas" atras="inicio" clase="m-frases"/><div class="tres"><${Elige} id="fn" etiqueta="Nivel" valor=${l} ops=${opNiv(1)} cambia=${setL}/><${Elige} id="fp" etiqueta="Pilar" valor=${p} ops=${[['', 'Todos'], ...PILARES.slice(1).map((t, i) => [String(i + 1), t])]} cambia=${setP}/><${Elige} id="fr" etiqueta="Registro" valor=${r} ops=${[['', 'Todos'], ['formal', 'Formal'], ['neutro', 'Neutro'], ['coloquial', 'Coloquial']]} cambia=${setR}/></div>
    ${x.length ? html`<button class="negro ancho" onClick=${() => practicar(sesion(x, S.rev), 'Frases y trampas')}>Practicar ${Math.min(10, x.length)}</button>
    <div class="lista">${x.map(i => { const u = D.frases.find(z => z.id === i.slice(2)), [mal, por] = u.trap.split('|'), o = ab === i; return html`<div key=${i}><button aria-expanded=${o} onClick=${() => setAb(o ? '' : i)}><span><b class="en" lang="en">${u.chunk}</b><small>${u.es}</small></span><small>${u.level}</small></button>
      ${o && html`<div class="abierto"><dl><dt>En español</dt><dd>${u.es}</dd><dt>Lo que suele salir</dt><dd class="mal" lang="en">${mal}</dd><dt>Natural</dt><dd class="en" lang="en"><b>${u.en}</b> <${Voz} t=${u.en}/></dd><dt>Más formal</dt><dd lang="en">${u.formal}</dd><dt>Más coloquial</dt><dd lang="en">${u.colo}</dd></dl><p>${por}</p><p>${u.nota}</p></div>`}</div>`; })}</div>` : html`<p>Ninguna frase cumple los tres filtros. Quita alguno.</p>`}`;
}
export function Escucha() {
  const fr = D.frases, [i, setI] = useState(() => Math.random() * fr.length | 0), [st, setSt] = useState(''), [res, setRes] = useState(null), tm = useRef(), u = fr[i], [en, son] = u.link.split('|');
  useEffect(() => () => { clearInterval(tm.current); callar(); }, []);
  const sombra = async () => {
    setRes(null); const t0 = Date.now(); setSt('Escucha'); await decir(u.en); let q = Math.max(3, Math.ceil((Date.now() - t0) / 1000) + 1); setSt('Repite: ' + q); clearInterval(tm.current);
    tm.current = setInterval(() => { q--; if (q > 0) setSt('Repite: ' + q); else { clearInterval(tm.current); setSt('eval'); } }, 1000);
    if (puedeOir()) oir(t => { clearInterval(tm.current); setRes({ t, ...difer(u.en, t) }); setSt('eval'); }, () => { });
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
