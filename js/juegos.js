// Tarjetas a medida, contrarreloj, historias, inglés de la calle, errores.
import { AP, DE } from './idioma.js';
import { html, useState, useEffect, useRef, Ico, Voz, Elige, Seg, Cab, Barra, Interruptor, ir, practicar, Trad, ve } from './ui.js';
import { S, A, adulto, emo } from './almacen.js';
import { D, NIV, ids, ficha, baraja, sesion, aprox } from './datos.js';
import { nuevas, Historia } from './feed.js';
import { errores, TIPOS } from './errores.js';
import { patrones, prueba } from './reglas.js';
import { decir, suena, tono, puedeOir } from './voz.js';
import { opNiv, nivel } from './pantallas.js';
import { deLista } from './diccionario.js';
const VER = { en: 'La palabra en ' + AP.nombre, es: 'La palabra en ' + DE.nombre, foto: 'Solo la foto', audio: 'Solo el audio', mix: `Alternando ${AP.nombre} y ${DE.nombre}` };
const MODO = { en: { escribe: 'traduce', elige: 'eligeES', habla: 'habla' }, es: { escribe: 'escribe', elige: 'elige', habla: 'di' }, foto: { escribe: 'foto', elige: 'elige', habla: 'di' }, audio: { escribe: 'dicta', traduce: 'dictaES', elige: 'oye', habla: 'habla' } };
export function Tarjetas() {
  const c = { ver: 'en', resp: 'escribe', foto: true, ipa: true, lee: true, pista: true, reloj: false, nivel: nivel(), de: 'todas', tema: '', n: 10, ...S.pref.tj }, pon = x => A.savePref({ tj: { ...c, ...x } });
  const de = { todas: ids.v(c.tema, c.nivel), nuevas: ids.v(c.tema, c.nivel).filter(i => !S.rev[i]?.reps), falladas: errores().pend.map(e => e.card_id).filter(i => i[0] === 'v'), guardadas: Object.keys(S.rev).filter(i => i[0] === 'v' && S.rev[i].saved_deep) }; S.listas.forEach(l => { de['l' + l.list_id] = deLista(l).map(w => 'v:' + w); });
  const L = (de[c.de] || de.todas).filter(i => ficha(i) && !S.rev[i]?.known && (c.ver !== 'foto' || ficha(i).p.foto));
  const empieza = () => { let k = 0; practicar(sesion(L, S.rev, c.n), 'Tarjetas a medida', () => { const v = c.ver === 'mix' ? (k++ % 2 ? 'es' : 'en') : c.ver; return { modo: MODO[v][c.resp] || 'traduce', foto: v === 'foto' || (v !== 'audio' && c.foto), ipa: c.ipa, lee: c.lee && v === 'en', pista: c.pista, reloj: c.reloj ? 12 : 0 }; }); };
  return html`<${Cab} t="Tarjetas a medida" sub="Decide qué ves y cómo respondes." atras="inicio" clase="m-tarjetas"/>
    <section class="campos"><${Elige} id="tv" etiqueta="Veo" valor=${c.ver} ops=${Object.entries(VER)} cambia=${v => pon({ ver: v })}/>
      <${Seg} etiqueta="Respondo" ops=${[['escribe', c.ver === 'audio' ? 'Escribo EN' : 'Escribo'], ...(c.ver === 'audio' ? [['traduce', 'Escribo ES']] : []), ['elige', 'Elijo'], ...(puedeOir() ? [['habla', 'Hablo']] : [])]} valor=${c.resp} cambia=${v => pon({ resp: v })}/></section>
    <section class="campos"><${Elige} id="td" etiqueta="Palabras" valor=${c.de} ops=${[['todas', 'Todas'], ['nuevas', 'Solo nuevas'], ['falladas', 'Las que he fallado'], ['guardadas', 'Mis guardadas'], ...S.listas.map(l => ['l' + l.list_id, 'Lista: ' + l.name])]} cambia=${v => pon({ de: v })}/>
      ${/^(todas|nuevas)$/.test(c.de) && html`<div class="dos"><${Elige} id="tl" etiqueta="Nivel" valor=${c.nivel} ops=${opNiv(1)} cambia=${v => pon({ nivel: v })}/><${Elige} id="tt" etiqueta="Tema" valor=${c.tema} ops=${[['', 'Todos'], ...D.temas.map(t => [t.id, emo(t.e) + t.n])]} cambia=${v => pon({ tema: v })}/></div>`}
      <${Seg} etiqueta="Cuántas" ops=${[5, 10, 20, 40].map(n => [n, String(n)])} valor=${c.n} cambia=${v => pon({ n: v })}/></section>
    <section>${[['foto', 'Con foto', 'Si la quitas, la verás al responder'], ['ipa', 'Pronunciación escrita', 'bi-JÁIND y /bɪˈhaɪnd/'], ['lee', 'Leer la palabra en voz alta'], ['pista', 'Permitir pistas'], ['reloj', 'Contra el reloj', '12 segundos por tarjeta']].map(([k, t, s]) => html`<${Interruptor} key=${k} id=${'tj' + k} t=${t} sub=${s} on=${c[k]} cambia=${v => pon({ [k]: v })}/>`)}</section>
    ${L.length ? html`<button class="negro ancho pega" onClick=${empieza}>Empezar con ${Math.min(c.n, L.length)}</button>` : html`<p>No hay palabras con esa selección. Cambia el tema, el nivel o el grupo.</p>`}`;
}
export function Contrarreloj() {
  const [q, setQ] = useState(null), [s, setS] = useState(60), [pt, setPt] = useState(0), [mal, setMal] = useState([]), [est, setEst] = useState('antes'), [ra, setRa] = useState(0), pool = useRef([]), fin = useRef(0);
  // La traducción falsa cambia siempre: misma clase de palabra y nivel parecido, sin repetir ninguna en la partida ni dar un sinónimo.
  const sig = p => (p.ke || p.es).toLowerCase().split(/, */), pinta = p => p.es.split(',')[0].trim(), usadas = useRef(new Set()), racha = useRef([0, 0]);
  const falsa = p => { const mio = sig(p), niv = NIV.indexOf(p.lv), vale = [...D.pal.values()].filter(q => q.es && q.w !== p.w && !usadas.current.has(pinta(q)) && !sig(q).some(x => mio.includes(x)) && !p.es.includes(pinta(q))), cerca = vale.filter(q => q.cat === p.cat && Math.abs(NIV.indexOf(q.lv) - niv) <= 1), L = cerca.length > 9 ? cerca : vale; return L[Math.random() * L.length | 0]; };
  const saca = () => {
    if (!pool.current.length) pool.current = baraja([...new Set([...Object.keys(S.rev).filter(i => i[0] === 'v' && ficha(i) && !S.rev[i].known), ...nuevas('')])]);
    const p = ficha(pool.current.pop()).p, [ult, n] = racha.current; let si = n > 2 ? !ult : Math.random() < .5; const o = si ? null : falsa(p); if (!o) si = true; racha.current = [si, si === ult ? n + 1 : 1]; const es = pinta(o || p); usadas.current.add(es); setQ({ p, si, es });
  };
  useEffect(() => { if (est !== 'juega') return; const z = setInterval(() => { const r = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000)); setS(r); if (!r) { setEst('fin'); tono(2); } }, 200); return () => clearInterval(z); }, [est]);
  useEffect(() => { if (est === 'fin') { A.puntos(pt); if (pt > (S.perfil.best_rush || 0)) A.savePerfil({ best_rush: pt }); } }, [est]);
  const di = v => { const ok = v === q.si; tono(ok ? 1 : 0); A.logAttempt({ card_id: 'v:' + q.p.w, mode: 'verdad', correct: ok, user_input: ok ? '' : (v ? 'Sí: ' : 'No: ') + q.es, expected: ok ? '' : q.p.es, error_type: ok ? '' : 'vocab', response_ms: 2000 }); if (ok) { setPt(pt + 10 + Math.min(20, ra * 2)); setRa(ra + 1); } else { setRa(0); fin.current -= 3000; setMal([...mal, q.p]); } saca(); };
  useEffect(() => { if (est !== 'juega') return; const f = e => { if (e.key === 'ArrowLeft') di(false); if (e.key === 'ArrowRight') di(true); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  const empieza = () => { setPt(0); setMal([]); setRa(0); setS(60); usadas.current.clear(); fin.current = Date.now() + 60000; saca(); setEst('juega'); };
  return html`<${Cab} t="Contrarreloj" atras="inicio" clase="m-reloj">${est === 'juega' && html`<div class="marcador"><b>${s}</b><b>${pt}</b><b>${adulto() ? 'x' : '🔥 '}${ra}</b></div>`}<//>
    ${est === 'juega' ? html`<div class="rapida"><h2 class="en" lang="en">${q.p.w}</h2><p class="gris">${aprox(q.p.ipa)}</p><p class="prop">= ${q.es}</p><div class="dos"><button class="blanco" onClick=${() => di(false)}>No</button><button class="negro" onClick=${() => di(true)}>Sí</button></div></div>`
      : html`<div class="vacio">${est === 'fin' ? html`<h2>${pt} puntos</h2><p>${pt >= (S.perfil.best_rush || 0) && pt ? '¡Tu mejor marca!' : 'Tu mejor marca: ' + (S.perfil.best_rush || 0)}</p>${mal.length > 0 && html`<p>Has fallado:</p><div class="lista">${mal.map((p, i) => html`<div class="par" key=${i}><b lang="en">${p.w}</b><span>${p.es}</span></div>`)}</div><button class="blanco" onClick=${() => practicar([...new Set(mal.map(p => 'v:' + p.w))], 'Falladas', { prod: true })}>Practicar las falladas</button>`}` : html`<h2>60 segundos</h2><p>Sale una palabra con una traducción. Di si es correcta. Cada fallo resta 3 segundos.</p><p>Tu mejor marca: ${S.perfil.best_rush || 0}</p>`}<button class="negro ancho" onClick=${empieza}>${est === 'fin' ? 'Otra vez' : 'Empezar'}</button></div>`}`;
}
export function Historias({ id }) {
  const h = D.historias[id]; if (id !== '' && h) return html`<${Cab} t="Historia" atras="historias" clase="m-historias"/><${Historia} h=${h} fin=${ok => ok && A.puntos(20)}/><button class="blanco" onClick=${() => ir('historias-' + (+id + 1) % D.historias.length)}>Otra historia</button>`;
  return html`<${Cab} t="Historias" sub="Lee, escucha y descubre el final." atras="inicio" clase="m-historias"/><button class="negro ancho" onClick=${() => ir('serie')}>La serie: La llave número siete</button><div class="lista">${D.historias.map((x, i) => html`<button key=${i} onClick=${() => ir('historias-' + i)}>${!adulto() && html`<i class="emo" aria-hidden="true">${x.e}</i>`}<span><b lang="en">${x.t}</b></span><small>${x.lv}</small></button>`)}</div>`;
}
const TC = [['', 'Todo'], ['corto', 'Formas cortas (gonna, wanna)'], ['jerga', 'Jerga'], ['modismo', 'Modismos']];
export function Calle() {
  const [t, setT] = useState(''), [r, setR] = useState(''), [ab, setAb] = useState(''), regs = [...new Set(D.calle.map(j => j.reg))], L = D.calle.filter(j => (!t || j.tipo === t) && (!r || j.reg === r));
  return html`<${Cab} t="Inglés de la calle" sub="Lo que oyes en series y chats, y no sale en los libros." atras="inicio" clase="m-calle"/><div class="dos"><${Elige} id="ct" etiqueta="Tipo" valor=${t} ops=${TC} cambia=${setT}/><${Elige} id="cr" etiqueta="Dónde se dice" valor=${r} ops=${[['', 'Todos'], ...regs.map(x => [x, x === 'todas' ? 'En todas partes' : x])]} cambia=${setR}/></div>
    ${L.length ? html`<button class="negro ancho" onClick=${() => practicar(sesion(L.map(j => 'j:' + j.w), S.rev), 'Inglés de la calle')}>Practicar ${Math.min(10, L.length)}</button><div class="lista">${L.map(j => html`<div key=${j.w}><button aria-expanded=${ab === j.w} onClick=${() => { decir(j.w); setAb(ab === j.w ? '' : j.w); }}><span><b lang="en">${j.w}</b>${ve() && html`<small>${j.es}</small>`}</span><small>${j.lv}</small></button>${ab === j.w && html`<div class="abierto"><p>${j.es}</p><p lang="en">= ${j.full}</p><p lang="en"><b>${j.ex}</b> <${Voz} t=${j.ex}/></p><${Trad}><p>${j.exes}</p><//><p class="gris">${j.reg === 'todas' ? 'Se oye en todas partes.' : 'Se oye sobre todo en: ' + j.reg + '.'}</p></div>`}</div>`)}</div>` : html`<p>No hay nada con esos filtros. Quita uno.</p>`}`;
}
export function Errores() {
  const { pend, ok } = errores(), [ab, setAb] = useState(''), G = Object.keys(TIPOS).map(t => [t, pend.filter(e => e.tipo === t)]).filter(g => g[1].length).sort((a, b) => b[1].length - a[1].length), ids = l => l.slice(0, 15).map(e => e.card_id), va = (l, t) => practicar(ids(l), t, { prod: true });
  const top = G[0], Pa = patrones().slice(0, 5);
  return html`<${Cab} t="Tus errores" sub=${pend.length ? `${pend.length} por superar, ${ok.length} ${ok.length === 1 ? 'superado' : 'superados'}` : ''}/>
    ${pend.length ? html`<div class="nota"><b>Lo que más te frena: ${TIPOS[top[0]][0].toLowerCase()}</b><p>${TIPOS[top[0]][2]}</p></div><button class="negro ancho" onClick=${() => practicar(prueba(), 'Prueba de tus errores')}>Hacer una prueba con mis errores</button><button class="blanco" onClick=${() => va(pend, 'Mis errores')}>Intentarlo de nuevo (${Math.min(15, pend.length)})</button><p class="gris">La prueba mezcla tus fallos con frases nuevas de la misma regla, y sale sola cada día en tu plan. Un error se supera con dos aciertos seguidos sin elegir opciones.</p>
      ${Pa.length > 0 && html`<section><h2>Lo que se repite</h2><div class="lista">${Pa.map(p => html`<button key=${p.t} onClick=${() => practicar(p.ids.slice(0, 6).map(id => ({ id, o: { prod: true, elige: true } })), p.t)}><span><b>${p.t}</b><small>${p.p}</small></span><small>${p.n} ${p.n === 1 ? 'vez' : 'veces'}</small></button>`)}</div></section><h2>Por tipo</h2>`}
      <div class="lista">${G.map(([t, l]) => html`<div key=${t}><button aria-expanded=${ab === t} onClick=${() => setAb(ab === t ? '' : t)}>${!adulto() && html`<i class="emo" aria-hidden="true">${TIPOS[t][1]}</i>`}<span><b>${TIPOS[t][0]}</b><${Barra} v=${l.length} de=${pend.length}/></span><small>${l.length}</small></button>
        ${ab === t && html`<div class="abierto"><p>${TIPOS[t][2]}</p><button class="blanco" onClick=${() => va(l, TIPOS[t][0])}>Practicar estos</button>${l.slice(0, 20).map(e => html`<div class="fallada" key=${e.card_id}><p>${e.user_input ? html`<del>${e.user_input}</del> ` : html`<span class="gris">En blanco. </span>`}<ins>${e.expected || ficha(e.card_id).t}</ins></p><small>${e.expected === ficha(e.card_id).t || !e.expected ? ficha(e.card_id).s : ficha(e.card_id).t}${e.veces > 1 ? `, fallada ${e.veces} veces` : ''}${e.bien ? ', a un acierto de superarla' : ''}</small></div>`)}</div>`}</div>`)}</div>`
      : html`<div class="vacio"><h2>${ok.length ? 'Los has superado todos' : 'Aún no hay errores'}</h2><p>Cuando falles algo, aparecerá aquí ordenado por tipo, con el porqué y un botón para volver a intentarlo.</p><button class="negro ancho" onClick=${() => ir('feed')}>Practicar un rato</button></div>`}`;
}
