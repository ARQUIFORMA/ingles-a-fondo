// Leer en voz alta: biblioteca por tema y nivel, corrección palabra a palabra y vocabulario desde el texto.
import { html, useState, useEffect, useRef, Ico, Voz, Elige, Seg, Cab, Barra, Interruptor, ir, practicar, avisar } from './ui.js';
import { S, A, adulto, emo } from './almacen.js';
import { D, NIV, aprox } from './datos.js';
import { nivel, opNiv } from './pantallas.js';
import { busca } from './matiz.js';
import { compara, consejo, dicha, enlaces, debil, sonido } from './oido.js';
import { decir, callar, oir, oirLargo, puedeOir, puedeGrabar, grabar, tono } from './voz.js';
export const TEM = { dia: 'Día a día', trabajo: 'Trabajo', obra: 'Obra y casas', viajes: 'Viajes', huespedes: 'Huéspedes', comida: 'Comida', salud: 'Salud', social: 'Gente', ideas: 'Ideas y ciencia' };
const est = id => S.pref.lec?.[id] || { n: 0, mal: [] }, pon = (id, x) => A.savePref({ lec: { ...S.pref.lec, [id]: { ...est(id), ...x, t: Date.now() } }, leyendo: id }), pc = x => Math.round(x * 100) + ' %';
export const aMedias = () => { const l = D.lecturas.find(x => x.id === S.pref.leyendo), e = l && est(l.id); return l && e.n > 0 && e.n < l.f.length ? { l, n: e.n } : null; };
// La siguiente que toca: de tu nivel y sin terminar.
export const propuesta = () => { const niv = S.perfil.current_level_num - 1; return [...D.lecturas].filter(l => l.tema !== 'libro' && !est(l.id).fin).sort((a, b) => Math.abs(NIV.indexOf(a.lv) - niv) - Math.abs(NIV.indexOf(b.lv) - niv))[0]; };
const Fila = ({ l }) => { const e = est(l.id), N = l.f.length; return html`<button onClick=${() => ir('leer-' + l.id)}>${!adulto() && html`<i class="emo" aria-hidden="true">${l.e}</i>`}<span><b lang="en">${l.t}</b><small>${l.tes}${l.caps.length ? `. ${l.caps.length} capítulos` : ''}${e.fin ? '. Leído' : e.n ? `. Vas por la frase ${e.n + 1} de ${N}` : ''}</small>${l.nota && html`<small>${l.nota}</small>`}${e.n > 0 && !e.fin && html`<${Barra} v=${e.n} de=${N}/>`}</span><small>${l.lv}</small></button>`; };
export function Leer({ id }) {
  const l = D.lecturas.find(x => x.id === id); if (l) return html`<${Lector} key=${id} l=${l}/>`;
  const c = { lv: nivel(), tema: '', ...S.pref.leer }, cam = x => A.savePref({ leer: { ...c, ...x } }), m = aMedias(), L = D.lecturas.filter(x => (!c.lv || x.lv === c.lv)), T = L.filter(x => x.tema !== 'libro' && (!c.tema || x.tema === c.tema)), B = L.filter(x => x.tema === 'libro');
  return html`<${Cab} t="Leer en voz alta" sub="Lee frase a frase. Te digo qué palabras no se entienden y cómo mejorarlas." atras="inicio" clase="m-historias"/>
    ${m && html`<button class="negro ancho" onClick=${() => ir('leer-' + m.l.id)}>Seguir con «${m.l.t}»</button>`}
    <div class="dos"><${Elige} id="lv" etiqueta="Nivel" valor=${c.lv} ops=${opNiv(1)} cambia=${v => cam({ lv: v })}/><${Elige} id="lt" etiqueta="Tema" valor=${c.tema} ops=${[['', 'Todos'], ...Object.entries(TEM)]} cambia=${v => cam({ tema: v })}/></div>
    ${T.length ? html`<section><h2>Textos cortos</h2><div class="lista">${T.map(x => html`<${Fila} key=${x.id} l=${x}/>`)}</div></section>` : html`<p>No hay textos con ese tema y nivel. <button class="plano" onClick=${() => cam({ lv: '', tema: c.tema })}>Ver todos los niveles</button></p>`}
    <section><h2>Libros cortos</h2>${B.length ? html`<div class="lista">${B.map(x => html`<${Fila} key=${x.id} l=${x}/>`)}</div>` : html`<p>No hay libros de ${c.lv}. <button class="plano" onClick=${() => cam({ lv: '' })}>Ver todos los niveles</button></p>`}</section>`;
}
// Una palabra que no se ha entendido: cómo suena, consejo y repetición suelta.
function Suelta({ w, oyo }) {
  const k = w.replace(/^[^\w]+|[^\w]+$/g, ''), i = sonido(k), [r, setR] = useState(null), [on, setOn] = useState(false), para = useRef(); useEffect(() => () => para.current?.(), []);
  const di = () => { if (on) return para.current(); setR(null); setOn(true); para.current = oir(L => { setOn(false); const ok = dicha(k, L); setR(ok ? { ok } : { t: L[0] }); tono(ok ? 1 : 0); }, m => { setOn(false); setR({ m }); }); };
  return html`<div class=${'nota suelta' + (r?.ok ? ' ya' : '')}><p><b lang="en">${k}</b>${i && html` <span>${aprox(i)}</span> <span class="gris">/${i}/</span>`}</p>${oyo && html`<p class="gris">Ha sonado como «<span lang="en">${oyo}</span>».</p>`}<p>${consejo(k, oyo)}</p>
    <div class="botones"><${Voz} t=${k} txt="Oír"/><button class="voz" onClick=${() => decir(k, .55)}>Despacio</button>${puedeOir() && html`<button class=${'voz' + (on ? ' on' : '')} onClick=${di}><${Ico} n="mic"/>${on ? 'Parar' : 'Repetir'}</button>`}</div>
    ${r && html`<p role="status" class=${r.ok ? 'bien' : r.m ? 'gris' : 'fallo'}>${r.ok ? 'Ahora sí se entiende.' : r.m || html`Aún no: se ha oído «<span lang="en">${r.t}</span>».`}</p>`}</div>`;
}
// Significado de una palabra tocada y guardarla para estudiarla.
function Significado({ w, f, l, cierra }) {
  const b = busca(w), id = b.b && 'v:' + b.b, r = id && S.rev[id], propia = !id && S.propias.find(u => u.chunk.toLowerCase() === b.k), g = r?.saved_deep || propia, k = w.replace(/^[^\w]+|[^\w]+$/g, '');
  const guarda = () => {
    if (id) A.marca(id, { saved_deep: true, known: false, personal_note: r?.personal_note || `${f[0]} (${f[1]})` });
    else A.importJSON(JSON.stringify({ Units: [{ unit_id: 'P2', card_id: 'M' + Date.now().toString(36), level_code: l.lv, strand: '2', register: 'neutro', chunk_en: k.toLowerCase(), example_en: f[0], example_es: f[1], answer_key: k }] }));
    avisar(`«${b.b || k}» guardada: saldrá en tus próximas sesiones`);
  };
  return html`<div class="nota signi" role="status"><button class="redondo" aria-label="Cerrar" onClick=${cierra}><${Ico} n="x"/></button><p><b lang="en">${k}</b>${b.b && b.b !== b.k ? html` <span class="gris">de «<span lang="en">${b.b}</span>»</span>` : ''}</p>${sonido(k) && html`<p class="gris">${aprox(sonido(k))} /${sonido(k)}/</p>`}<p>${b.es || 'No está en el diccionario. Mira la frase en español: puedes guardarla con ella.'}</p>${b.auto && html`<p class="gris">Traducción automática: compárala con la frase.</p>`}
    <div class="botones"><${Voz} t=${k} txt="Oír"/>${g ? html`<b class="bien">Guardada</b>` : html`<button class="negro" onClick=${guarda}>No la sé: guardar</button>`}${id && !g && html`<button class="blanco" onClick=${() => { A.marca(id, { known: true }); avisar('Anotado: ya la sabes'); cierra(); }}>Ya la sé</button>`}</div></div>`;
}
function Lector({ l }) {
  const N = l.f.length, ini = est(l.id), [i, setI] = useState(ini.n >= N ? 0 : ini.n), [r, setR] = useState(null), [ant, setAnt] = useState(null), [on, setOn] = useState(false), [m, setM] = useState(''), [w, setW] = useState(null), [fin, setFin] = useState(false), [ay, setAy] = useState(false), [g, setG] = useState(null), [url, setUrl] = useState(''), para = useRef(), arriba = useRef(), notas = useRef([]);
  const largo = !!S.pref.corrido, dos = S.pref.dos !== false, cap = l.caps.filter(c => c.i <= i).pop(), tope = Math.min(N, l.caps.find(c => c.i > i)?.i ?? N), F = l.f.slice(i, largo ? Math.min(tope, i + 3) : i + 1), en = F.map(x => x[0]).join(' '), es = F.map(x => x[1]).join(' '), oye = puedeOir();
  useEffect(() => () => { para.current?.(); callar(); }, []); useEffect(() => () => { url && URL.revokeObjectURL(url); }, [url]);
  const limpia = () => { para.current?.(); setOn(false); setR(null); setAnt(null); setM(''); setW(null); setUrl(''); };
  const va = n => { callar(); limpia(); if (n >= N) { pon(l.id, { n: N, fin: true }); if (!ini.fin && !fin) { A.logAttempt({ card_id: 'b:' + l.id, mode: 'lectura', correct: true, self_score: 3, response_ms: 5000 }); A.puntos(30); } tono(2); setFin(true); } else { setI(n); pon(l.id, { n }); } arriba.current?.closest('.pagina')?.scrollTo(0, 0); };
  const oido = L => {
    setOn(false); setM(''); const x = compara(en, L); if (r) setAnt(r.nota); setR(x); setW(null); tono(x.nota >= .8 ? 1 : 0); if (!r && x.nota >= .8) A.puntos(10); notas.current = [...notas.current.filter(q => q[0] !== i), [i, x.nota]];
    // Cada frase cuenta por separado: la que no se entiende vuelve en Errores hasta que salga dos veces.
    let p = 0; F.forEach(([e], k) => { const n = e.split(/\s+/).length, W = x.W.slice(p, p + n), no = W.filter(q => q.ok).length / n; p += n; const ok = no >= .8; A.logAttempt({ card_id: `l:${l.id}.${i + k}`, mode: 'habla', correct: ok, self_score: ok ? 3 : 1, user_input: ok ? '' : F.length > 1 ? W.filter(q => q.ok).map(q => q.w).join(' ') : x.t, expected: ok ? '' : e, error_type: ok ? '' : 'pron', response_ms: 1500 + n * 400 }); });
    const mal = x.W.filter(q => !q.ok).map(q => busca(q.w).b).filter(Boolean); if (mal.length) pon(l.id, { mal: [...new Set([...mal, ...est(l.id).mal || []])].slice(0, 20) });
  };
  const lee = () => { if (on) return para.current(); setM('Te escucho…'); setOn(true); para.current = (largo ? oirLargo : oir)(oido, x => { setOn(false); setM(x); }); };
  const graba = async () => { try { if (g) { setUrl(await g()); setG(null); } else { const f = await grabar(); setG(() => f); } } catch (e) { avisar('No hay permiso para usar el micrófono. Actívalo en los ajustes del navegador.'); } };
  if (fin) {
    const med = notas.current.length ? notas.current.reduce((s, x) => s + x[1], 0) / notas.current.length : null, mal = (est(l.id).mal || []).filter(x => D.pal.get(x)), gu = D.lecturas.filter(x => x.tema === l.tema && x.id !== l.id && !est(x.id).fin).sort((a, b) => Math.abs(NIV.indexOf(a.lv) - NIV.indexOf(l.lv)) - Math.abs(NIV.indexOf(b.lv) - NIV.indexOf(l.lv)))[0];
    return html`<div ref=${arriba}><${Cab} t="Texto terminado" sub=${l.t} atras="leer" clase="m-historias"/></div>${med != null && html`<p>Se te ha entendido el <b>${pc(med)}</b> de media${notas.current.length < N ? ' en lo que has leído en voz alta' : ''}.</p>`}
      ${mal.length > 0 && html`<section><h2>Palabras que más te han costado</h2><p lang="en">${mal.join(', ')}</p><button class="negro ancho" onClick=${() => practicar(mal.map(x => ({ id: 'v:' + x, o: { modo: oye ? 'habla' : 'dicta' } })), 'Palabras de «' + l.t + '»')}>${oye ? 'Repetirlas en voz alta' : 'Practicarlas'}</button></section>`}
      <button class="blanco ancho" onClick=${() => decir(l.f.map(x => x[0]).join(' '))}>Escuchar entero</button><button class="blanco ancho" onClick=${() => { setFin(false); notas.current = []; pon(l.id, { mal: [] }); setI(0); }}>Leerlo otra vez</button>${gu && html`<button class="blanco ancho" onClick=${() => ir('leer-' + gu.id)}>Siguiente: ${gu.t}</button>`}`;
  }
  const En = enlaces(en), pals = r ? r.W : en.split(/\s+/).map(x => ({ w: x, ok: null })), mal = r ? [...new Map(r.W.filter(x => !x.ok).map(x => [x.w.toLowerCase().replace(/[^\w']/g, ''), x])).values()].slice(0, 4) : [], fw = w != null && (() => { let p = 0; for (const f of F) { p += f[0].split(/\s+/).length; if (w < p) return f; } return F[0]; })();
  return html`<div ref=${arriba}><${Cab} t=${l.t} sub=${cap ? html`<span lang="en">${cap.t}</span>, ${cap.es.toLowerCase()}` : l.tes} atras="leer" clase="m-historias"/></div><div class="avance"><${Barra} v=${i} de=${N}/><small>${i + 1}${F.length > 1 ? '-' + (i + F.length) : ''} de ${N}</small></div>
    <div class="sombra lector"><p class="tocable en" lang="en">${pals.map((x, k) => { const b = busca(x.w).b; return html`<button key=${i + '-' + k} type="button" class=${(x.ok === null ? '' : x.ok ? 'si' : 'no') + (b && S.rev['v:' + b]?.saved_deep ? ' gua' : '')} aria-pressed=${w === k} aria-label=${x.w + (x.ok === false ? ', no se ha entendido' : '')} onClick=${() => { setW(w === k ? null : k); suenaPal(x.w); }}>${x.w}</button>${ay && En[k] ? html`<i class="une" aria-hidden="true">‿</i>` : ' '}`; })}</p>
      ${ay && html`<p class="guia">${pals.map((x, k) => { const d = debil(x.w), s = sonido(x.w); return html`<span key=${k} class=${d ? 'debil' : ''}>${d || (s ? aprox(s) : x.w.replace(/[^\w'-]/g, ''))}</span>`; }).map((x, k) => [x, En[k] ? '‿' : ' '])}</p><p class="gris">‿ une dos palabras sin pausa. Las grises se dicen rápido y flojo; el peso va en las demás.</p>`}
      ${dos ? html`<p>${es}</p>` : r && html`<p>${es}</p>`}</div>
    ${w != null && html`<${Significado} w=${pals[w].w} f=${fw} l=${l} cierra=${() => setW(null)}/>`}
    <div class="botones"><button class="voz" onClick=${() => decir(en)}><${Ico} n="voz"/>Escuchar</button><button class="voz" onClick=${() => decir(en, .6)}>Despacio</button><button class="voz" aria-pressed=${ay} onClick=${() => setAy(!ay)}>Cómo suena</button></div>
    ${r && html`<div role="status"><h2 class=${r.nota >= .8 ? 'bien' : 'fallo'}>${r.ok ? 'Se te entiende todo' : `Se te entiende el ${pc(r.nota)}`}</h2>${ant != null && html`<p>${r.nota > ant ? `Antes, el ${pc(ant)}: has mejorado.` : r.nota === ant ? 'Igual que antes. Prueba a repetir solo las palabras de abajo.' : `Antes, el ${pc(ant)}. Escúchala una vez más antes de repetir.`}</p>`}</div>${mal.map(x => html`<${Suelta} key=${i + x.w} w=${x.w} oyo=${x.oyo}/>`)}`}
    <div class="campos">${oye ? html`<button class=${'negro micro' + (on ? ' on' : '')} onClick=${lee}><${Ico} n="mic"/>${on ? 'He terminado' : r ? 'Repetir la frase' : largo ? 'Leer en voz alta' : 'Leer la frase'}</button>` : html`<p class="aviso">Este navegador no reconoce la voz. Escucha, lee en voz alta y grábate para comparar.</p>`}${m && html`<p role="status" class="gris">${m}</p>`}
      ${puedeGrabar() && (!oye || r) && html`<button class="blanco" onClick=${graba}>${g ? 'Parar y escuchar' : 'Grabarme y comparar'}</button>`}${url && html`<div class="dos"><${Voz} t=${en} txt="Modelo"/><button class="voz" onClick=${() => new Audio(url).play()}><${Ico} n="voz"/>Yo</button></div>`}
      <div class="dos"><button class="blanco" disabled=${!i} onClick=${() => va(Math.max(0, i - (largo ? 3 : 1)))}>Anterior</button><button class=${r?.nota >= .8 || !oye ? 'negro' : 'blanco'} onClick=${() => va(i + F.length)}>${i + F.length >= N ? 'Terminar' : 'Siguiente'}</button></div></div>
    <details class="nota"><summary>Opciones de lectura</summary><${Interruptor} id="lc" t="Leer de corrido" sub="Tres frases seguidas en vez de una" on=${largo} cambia=${v => { limpia(); A.savePref({ corrido: v }); }}/><${Interruptor} id="ld" t="Ver el español" sub="Si lo quitas, sale después de leer" on=${dos} cambia=${v => A.savePref({ dos: v })}/><button class="plano" onClick=${() => { limpia(); setI(0); pon(l.id, { n: 0 }); }}>Empezar desde el principio</button></details>
    <p class="gris">Toca una palabra para ver qué significa y guardarla. Mide si se te entiende, no tu acento. El reconocimiento lo hace tu navegador, que puede usar su servicio en línea.</p>`;
}
const suenaPal = w => S.pref.sonido && decir(w.replace(/[^\w'-]/g, ''), undefined, true);
