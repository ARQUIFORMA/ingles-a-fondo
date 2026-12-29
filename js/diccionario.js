// Diccionario interno y listas propias de vocabulario.
import { html, useState, Ico, Voz, Elige, Seg, Cab, Hoja, ir, practicar, avisar, Foto, dominar, Trad } from './ui.js';
import { S, A, uid, emo } from './almacen.js';
import { D, buscar, sesion, ficha } from './datos.js';
import { Fonema, Lado } from './practica.js';
import { formas } from './texto.js';
import { decir } from './voz.js';
import { opNiv } from './pantallas.js';
const CAT = { n: 'sustantivo', v: 'verbo', a: 'adjetivo', r: 'adverbio' };
export const deLista = l => l.words_pipe.split('|').filter(w => D.pal.get(w)?.es);
function Guardar({ ws, cerrar }) {
  const [n, setN] = useState(''), mete = (l) => { A.addPalabras(l.list_id, ws); avisar(`${ws.length === 1 ? '«' + ws[0] + '» guardada' : ws.length + ' palabras guardadas'} en ${l.name}`); cerrar(true); };
  return html`<${Hoja} abierta=${!!ws} cerrar=${() => cerrar()} titulo="Guardar en una lista"><div class="ops">${S.listas.map(l => html`<button key=${l.list_id} onClick=${() => mete(l)}><span>${l.name}<small>${deLista(l).length} palabras</small></span><${Ico} n="mas"/></button>`)}</div>
    <form class="fila" onSubmit=${e => { e.preventDefault(); if (!n.trim()) return; const l = { list_id: uid(), name: n.trim(), words_pipe: '' }; A.saveLista(l); setN(''); mete(l); }}><div><label for="nl">Lista nueva</label><input id="nl" type="text" placeholder="Obra, viajes, reuniones…" value=${n} onInput=${e => setN(e.target.value)}/></div><button class="negro">Crear y guardar</button></form><//>`;
}
export function Palabra({ w, cerrar, abre }) {
  const [g, setG] = useState(null), p = w && D.pal.get(w);
  const ej = p && D.frases.find(u => new RegExp('\\b' + p.w.replace(/[^\w ]/g, '.') + '\\b', 'i').test(u.en)), t = p && D.temas.find(x => x.id === p.tema);
  return html`<${Hoja} abierta=${!!p} cerrar=${cerrar} titulo=${p?.w || ''}>${p && html`<div class="palabra">
    <div class="cara"><${Foto} p=${p}/><${Fonema} w=${p.w}/><${Lado} id=${'v:' + p.w} oye=${p.w}/></div><p class="es">${p.es}</p><p class="gris">${[...p.cat].map(c => CAT[c]).join(', ')}${p.cat ? '. ' : ''}Nivel ${p.lv}${t ? '. Tema: ' + t.n : ''}</p>
    ${p.auto && html`<p class="aviso">Traducción automática sin revisar. Puede no ser la más natural.</p>`}
    <div class="dos"><button class="negro" onClick=${() => dominar('v:' + p.w)}>Fijar esta palabra</button><button class="blanco" onClick=${() => setG([p.w])}>Añadir a una lista</button></div>
    ${formas(p.w, p.cat, D.irr).length > 0 && html`<h3>Variantes</h3><table><tbody>${formas(p.w, p.cat, D.irr).map(([a, b]) => html`<tr key=${a}><td>${a}</td><td lang="en"><b>${b}</b></td></tr>`)}</tbody></table>`}
    ${p.fam.length > 0 && html`<h3>Misma familia</h3><div class="fichas">${p.fam.map(f => html`<button key=${f} lang="en" onClick=${() => abre(f)}>${f}</button>`)}</div>`}
    ${ej && html`<h3>En una frase</h3><p lang="en"><b>${ej.en}</b></p><${Trad}><p>${ej.es}</p><//>`}</div>`}
    <${Guardar} ws=${g} cerrar=${() => setG(null)}/><//>`;
}
export function Diccionario() {
  const [q, setQ] = useState(''), [l, setL] = useState(''), [n, setN] = useState(60), [w, setW] = useState(null), [sel, setSel] = useState(null), [g, setG] = useState(null), r = buscar(q, l, n);
  const toca = x => sel ? setSel(sel.includes(x) ? sel.filter(y => y !== x) : [...sel, x]) : setW(x);
  return html`<${Cab} t="Diccionario"/><${Seg} etiqueta="Vista" ops=${[['dicc', 'Buscar'], ['listas', 'Mis listas']]} valor="dicc" cambia=${ir}/>
    <div class="busca"><${Ico} n="lupa"/><input id="q" type="search" aria-label="Buscar en inglés o español" placeholder="Busca en inglés o español" autocapitalize="off" autocorrect="off" value=${q} onInput=${e => { setQ(e.target.value); setN(60); }}/></div>
    <div class="fila"><${Elige} id="dn" etiqueta="Nivel" valor=${l} ops=${opNiv(1)} cambia=${v => { setL(v); setN(60); }}/><button class="blanco" onClick=${() => setSel(sel ? null : [])}>${sel ? 'Cancelar' : 'Elegir varias'}</button></div>
    <p class="gris" role="status">${r.n.toLocaleString('es')} ${r.n === 1 ? 'palabra' : 'palabras'}</p>
    ${r.n ? html`<div class="lista">${r.l.map(o => html`<button key=${o.w} aria-pressed=${sel ? sel.includes(o.w) : undefined} onClick=${() => toca(o.w)}><i class="emo" aria-hidden="true">${sel ? (sel.includes(o.w) ? html`<${Ico} n="ok"/>` : '') : html`<${Foto} p=${o} mini clase="foto-s"/>`}</i><span><b lang="en">${o.w}</b><small>${o.es}</small></span><small>${o.lv}</small></button>`)}</div>
      ${r.n > n && html`<button class="plano" onClick=${() => setN(n + 120)}>Ver más</button>`}` : html`<p>No está en el diccionario. Prueba con la forma base (go, no went) o en español.</p>`}
    ${sel?.length > 0 && html`<button class="negro ancho pega" onClick=${() => setG(sel)}>Agrupar ${sel.length} en una lista</button>`}
    <${Palabra} w=${w} cerrar=${() => setW(null)} abre=${setW}/><${Guardar} ws=${g} cerrar=${ok => { setG(null); if (ok) setSel(null); }}/>`;
}
const deSis = k => Object.keys(S.rev).filter(i => S.rev[i][k] && ficha(i));
export function Sistema({ id }) {
  const g = id === 'guardadas', L = deSis(g ? 'saved_deep' : 'known');
  return html`<${Cab} t=${g ? 'Guardadas' : 'Ya las sé'} sub=${g ? 'Lo que apartaste para más adelante.' : 'No aparecen al practicar. Devuélvelas si se te olvidan.'} atras="listas" clase="m-listas"/>${g && L.length > 0 && html`<button class="negro ancho" onClick=${() => practicar(sesion(L, S.rev, 20), 'Guardadas', { prod: true })}>Practicar todas</button><p>O toca una para practicarla sola hasta fijarla.</p>`}
    ${L.length ? html`<div class="lista">${L.map(i => { const f = ficha(i); return g ? html`<div class="linea2" key=${i}><button onClick=${() => dominar(i)}><span><b lang="en">${f.t}</b><small>${f.s}</small></span><${Ico} n="sigue"/></button><button class="redondo" aria-label=${'Quitar ' + f.t} onClick=${() => A.marca(i, { saved_deep: false })}><${Ico} n="x"/></button></div>` : html`<div class="par linea2" key=${i}><span><b lang="en">${f.t}</b><small>${f.s}</small></span><button class="blanco" onClick=${() => A.marca(i, { known: false })}>Devolver</button></div>`; })}</div>` : html`<p>${g ? 'Toca «Guardar» al lado de cualquier tarjeta y la tendrás aquí.' : 'Toca «Ya la sé» al lado de una tarjeta y dejará de salir.'}</p>`}`;
}
export function Listas() {
  return html`<${Cab} t="Mis listas"/><${Seg} etiqueta="Vista" ops=${[['dicc', 'Buscar'], ['listas', 'Mis listas']]} valor="listas" cambia=${ir}/>
    <div class="dos"><button class="nota" onClick=${() => ir('marcadas-guardadas')}><b>${emo('🔖')}Guardadas</b><p>${deSis('saved_deep').length}</p></button><button class="nota" onClick=${() => ir('marcadas-sabidas')}><b>${emo('✅')}Ya las sé</b><p>${deSis('known').length}</p></button></div>
    ${S.listas.length ? html`<div class="lista">${S.listas.map(l => html`<button key=${l.list_id} onClick=${() => ir('lista-' + l.list_id)}><span><b>${l.name}</b><small lang="en">${deLista(l).slice(0, 4).join(', ')}</small></span><small>${deLista(l).length}</small></button>`)}</div>`
      : html`<div class="vacio"><h2>Agrupa tu propio vocabulario</h2><p>Busca palabras en el diccionario, elige varias y guárdalas juntas: una obra, un viaje, una reunión.</p></div>`}<button class="negro ancho" onClick=${() => ir('dicc')}>Buscar palabras</button>`;
}
export function Lista({ id }) {
  const l = S.listas.find(x => x.list_id === id), [w, setW] = useState(null), [b, setB] = useState(false); if (!l) return html`<${Cab} t="Esa lista ya no existe" atras="listas"/>`; const ws = deLista(l);
  return html`<${Cab} t=${l.name} atras="listas" clase="m-listas"/>${ws.length > 0 && html`<button class="negro ancho" onClick=${() => practicar(sesion(ws.map(x => 'v:' + x), S.rev, 20), l.name)}>Practicar</button>`}
    <div class="lista">${ws.map(x => { const o = D.pal.get(x); return html`<div class="linea2" key=${x}><button onClick=${() => { decir(x); setW(x); }}><i class="emo" aria-hidden="true"><${Foto} p=${o} mini clase="foto-s"/></i><span><b lang="en">${x}</b><small>${o.es}</small></span></button><button class="redondo" aria-label=${'Quitar ' + x} onClick=${() => A.saveLista({ ...l, words_pipe: ws.filter(y => y !== x).join('|') })}><${Ico} n="x"/></button></div>`; })}</div>
    <label for="nom">Nombre de la lista</label><input id="nom" type="text" value=${l.name} onChange=${e => e.target.value.trim() && A.saveLista({ ...l, name: e.target.value.trim() })}/>
    ${b ? html`<div class="dos"><button class="rojo" onClick=${() => { A.delLista(id); ir('listas'); }}>Borrar «${l.name}»</button><button class="blanco" onClick=${() => setB(false)}>Conservarla</button></div>` : html`<button class="plano" onClick=${() => setB(true)}>Borrar lista…</button>`}
    <${Palabra} w=${w} cerrar=${() => setW(null)} abre=${setW}/>`;
}
