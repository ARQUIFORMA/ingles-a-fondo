// Producción propia: escribir textos corregidos y hablar.
import { html, useState, useEffect, useRef, Ico, Voz, Elige, Seg, Cab, Interruptor, ir, practicar, avisar } from './ui.js';
import { S, A, uid, emo } from './almacen.js';
import { D, ids, ficha, NIV, baraja } from './datos.js';
import { corregir } from './corrector.js';
import { TIPOS } from './errores.js';
import { nivel } from './pantallas.js';
import { traduce, prepara, frasesDe, porque, AVISO } from './traduce.js';
import { Matiz, Tocable } from './matiz.js';
import { reglaDe } from './reglas.js';
import { compara } from './oido.js';
import { Frase, Una, PorPartes } from './frase.js';
import { MiVoz, Grabaciones, olvida } from './graba.js';
import { Fonema, Habla } from './practica.js';
import { decir, tono } from './voz.js';
const TEMAS = { A1: ['Preséntate: nombre, edad, trabajo.', 'Describe tu casa.', '¿Qué haces un día normal?', 'Tu comida favorita.', 'Describe a tu mejor amigo o amiga.'], A2: ['¿Qué hiciste el fin de semana?', 'Tus planes para el próximo viaje.', 'Escribe a un hotel para reservar.', 'Compara tu ciudad con otra.', 'Cuenta un día que salió mal.'], B1: ['Una decisión que cambió tu vida.', 'Reclama por un pedido que llegó roto.', '¿Vivir en el campo o en la ciudad?', 'Cuenta una película sin decir el título.', 'Si te tocara la lotería…'], B2: ['Convence a tu jefe de teletrabajar.', '¿Las redes sociales nos unen o nos aíslan?', 'Explica un proyecto a un cliente que duda.', 'Rechaza una invitación sin quedar mal.'], C1: ['Critica con tacto el trabajo de un compañero.', 'Defiende una idea en la que no crees.', 'Una columna de opinión sobre tu barrio.'], C2: ['Una reseña demoledora pero educadísima.', 'Describe un silencio incómodo.', 'Escribe con ironía sobre el progreso.'] };
// Corrige un texto, lo guarda y manda los fallos a Errores.
export async function revisa(t, tm, lv, quita) {
  const x = await corregir(t, S.pref.linea !== false, S.perfil.primary_accent === 'UK', quita), tid = uid(), L = x.E.map(({ m, b, t, p, fm, fb }) => ({ m, b, t, p, fm, fb }));
  const Fr = frasesDe(x.bien), Tr = await traduce(Fr); x.trad = Fr.map((f, i) => [f, Tr[i]]); x.sinTrad = AVISO[porque()] || '';
  L.forEach(q => { q.es = Fr.map((f, i) => q.fb?.includes(f) ? Tr[i] : '').filter(Boolean).join(' '); });
  A.saveTexto({ text_id: tid, created_at: new Date().toISOString(), level_code: lv, prompt: tm, original_text: t, corrected_text: x.bien, errors_json: JSON.stringify(L) });
  L.forEach((q, i) => q.fm && A.logAttempt({ card_id: 'w:' + tid + '.' + i, mode: 'texto', correct: false, self_score: 1, user_input: q.m || '…', expected: q.b, error_type: q.t, response_ms: 5000 }));
  A.logAttempt({ card_id: 'w:' + tid, mode: 'texto', correct: true, response_ms: Math.min(6e4, t.trim().split(/\s+/).length * 2000) }); A.puntos(20); tono(x.E.length ? 1 : 2); return { ...x, tid };
}
export function Escribir({ id }) {
  const viejo = S.textos.find(t => t.text_id === id), [tm, setTm] = useState(() => viejo?.prompt || TEMAS[nivel()][0]), [t, setT] = useState(viejo?.original_text || ''), [r, setR] = useState(null), [esp, setEsp] = useState(false), [ab, setAb] = useState(null), [mas, setMas] = useState([]), linea = S.pref.linea !== false, n = t.trim() ? t.trim().split(/\s+/).length : 0;
  const ve = async e => {
    e.preventDefault(); if (n < 3) return avisar('Escribe al menos una frase'); prepara(); setEsp(true); setMas([]); const x = await revisa(t, tm, nivel()); setEsp(false); setR(x); setAb(null);
  };
  const marca = () => { const o = []; let p = 0; r.E.forEach((e, i) => { o.push(t.slice(p, e.o)); o.push(html`<button key=${i} class="err" aria-label=${'Error: ' + e.m} aria-pressed=${ab === i} onClick=${() => setAb(ab === i ? null : i)}>${e.m.trim() ? html`<del>${e.m}</del>` : ''}<ins>${e.b.trim() || '∅'}</ins></button>`); p = e.o + e.l; }); return [...o, t.slice(p)]; };
  if (r) return html`<${Cab} t=${r.E.length ? r.E.length === 1 ? '1 corrección' : r.E.length + ' correcciones' : 'Sin errores detectados'} atras="inicio" clase="m-escribir"/><p class="gris">${tm}</p><div class="texto" lang="en">${marca()}</div>
    ${r.E.length > 0 && html`<p class="gris">Toca una corrección o mírala en la lista.</p>`}${r.fuente === 'fallo' && html`<p class="aviso">El corrector en línea no ha respondido. Esto es solo lo que detectan las reglas de la app, así que puede faltar algo. Prueba otra vez con conexión.</p>`}
    <div class="lista">${r.E.map((e, i) => html`<div class=${'par' + (ab === i ? ' el' : '')} key=${i}><p lang="en">${e.m.trim() && html`<del>${e.m}</del> `}<ins>${e.b.trim() || 'sobra'}</ins></p><p>${emo(TIPOS[e.t][1])}${e.p}</p>${e.alt?.length > 0 && e.m.toLowerCase() !== e.b.toLowerCase() && html`<small lang="en">También: ${e.alt.join(', ')}</small>`}${e.en && e.t === 'otro' && html`<small lang="en">${e.en}</small>`}</div>`)}</div>
    ${r.trad.length > 0 && html`<section><h2>Lo que has dicho, en español</h2><p class="gris">Compruébalo: ¿es lo que tenías en la cabeza?</p>${r.sinTrad && html`<p class="aviso">${r.sinTrad} Mientras, tienes la explicación de cada tiempo y el significado palabra a palabra.</p>`}<div class="lista">${r.trad.map(([en, es], i) => html`<${Matiz} key=${r.tid + i} en=${en} es=${es} tid=${r.tid} cambia=${id => setMas(m => [...m, id])}/>`)}</div>${r.trad.some(x => x[1]) && html`<p class="gris">Traducción automática: puede no captar un matiz.</p>`}</section>`}
    ${r.avisos.map(a => html`<p class="aviso" key=${a}>${a}</p>`)}
    ${(r.E.some(e => e.fm) || mas.length > 0) && html`<button class="negro ancho" onClick=${() => { const w = [...r.E.map((e, i) => e.fm && 'w:' + r.tid + '.' + i).filter(Boolean), ...mas], reg = [...new Set(r.E.map(e => e.fm && reglaDe(e.t, e.fm, e.fb)).filter(Boolean))].slice(0, 3).flatMap(x => baraja(ids.r(x.id)).slice(0, 2)); practicar([...w, ...reg], 'Mis frases', { prod: true }); }}>Practicar estos errores</button>`}
    ${html`<div class="nota"><b>${r.E.length ? 'Texto corregido' : 'Tu texto'}</b><${Tocable} t=${r.bien}/><p class="gris">Toca una palabra para ver qué significa.</p><${Voz} t=${r.bien} txt="Escuchar"/></div>`}<button class="blanco" onClick=${() => setR(null)}>Reescribirlo yo</button><button class="plano" onClick=${() => { setT(''); setR(null); }}>Escribir otro texto</button><p class="gris">Un corrector automático no lo ve todo, sobre todo el tono y las frases que son correctas pero suenan raras.</p>`;
  return html`<${Cab} t="Escribir" sub="Escribe lo que te salga. Luego vemos los errores." atras="inicio" clase="m-escribir"/><${Elige} id="et" etiqueta="Tema" valor=${tm} ops=${[...new Set([tm, ...TEMAS[nivel()], ...TEMAS[NIV[Math.max(0, NIV.indexOf(nivel()) - 1)]], 'Tema libre'])].map(x => [x, x])} cambia=${setTm}/>
    <form onSubmit=${ve}><label for="tx">Tu texto en inglés</label><textarea id="tx" lang="en" rows="9" spellcheck="false" autocorrect="off" autocapitalize="off" value=${t} onInput=${e => setT(e.target.value)}></textarea><p class="gris">${n} ${n === 1 ? 'palabra' : 'palabras'}</p><button class="negro" disabled=${esp}>${esp ? 'Corrigiendo…' : 'Corregir'}</button></form>
    <${Interruptor} id="li" t="Corrección completa" sub="Envía el texto a LanguageTool, un servicio externo gratuito. No pongas datos privados." on=${linea} cambia=${v => A.savePref({ linea: v })}/><${Interruptor} id="tr" t="Traducir lo que escribo" sub="Con el traductor de Chrome si lo tienes; si no, envía el texto a MyMemory, otro servicio externo gratuito." on=${S.pref.trad !== false} cambia=${v => A.savePref({ trad: v })}/><p class="gris">Corrige: <a href="https://languagetool.org" target="_blank" rel="noopener">LanguageTool</a> y las reglas de esta app para hispanohablantes.</p>
    ${S.textos.length > 0 && html`<section><h2>Tus textos</h2><div class="lista">${S.textos.slice(0, 20).map(x => { const k = JSON.parse(x.errors_json || '[]').length; return html`<button key=${x.text_id} onClick=${() => { setTm(x.prompt); setT(x.original_text); document.querySelector('.pagina').scrollTo(0, 0); }}><span><b>${x.prompt}</b><small lang="en">${x.original_text.slice(0, 60)}</small></span><small>${k ? k + (k === 1 ? ' error' : ' errores') : 'limpio'}</small></button>`; })}</div></section>`}`;
}
const TRABA = ['She sells seashells by the seashore.', 'I thought a thought, but the thought I thought wasn’t the thought I thought I thought.', 'Three free throws.', 'Red lorry, yellow lorry.', 'How can a clam cram in a clean cream can?', 'Fuzzy Wuzzy was a bear.', 'I scream, you scream, we all scream for ice cream.', 'Which witch wished which wicked wish?'];
export function Hablar() {
  const [q, setQ] = useState('palabras'), saca = k => { const niv = S.perfil.current_level_num, cerca = l => { const c = l.filter(i => Math.abs(NIV.indexOf(ficha(i).lv) + 1 - niv) <= 1 && !S.rev[i]?.known); return ficha(baraja(c.length ? c : l)[0]); }; if (k === 'palabras') { const f = cerca(ids.v()); return { id: f.id, en: f.p.w, es: f.p.es }; } if (k === 'frases') { const f = cerca(ids.f()); return { id: f.id, en: f.u.en, es: f.u.es }; } if (k === 'calle') { const f = cerca(ids.j()); return { id: f.id, en: f.j.ex, es: f.j.exes }; } return { en: baraja(TRABA)[0], es: 'Trabalenguas: primero lento y claro, luego rápido.' }; };
  const [x, setX] = useState(() => saca('palabras')), [r, setR] = useState(null), otra = (k = q) => { setQ(k); setX(saca(k)); setR(null); olvida(); };
  const oido = L => { if (!L) return otra(); const b = compara(x.en, L); setR(b); tono(b.nota >= .75 ? 1 : 0); if (b.nota >= .75) A.puntos(10); if (x.id) A.logAttempt({ card_id: x.id, mode: 'habla', correct: b.nota >= .75, self_score: b.nota >= .75 ? 3 : 1, user_input: b.t, expected: b.nota >= .75 ? '' : x.en, error_type: b.nota >= .75 ? '' : 'pron', response_ms: 6000 }); };
  const mal = r ? r.W.filter(p => !p.ok).slice(0, 4) : [];
  return html`<${Cab} t="Hablar" atras="inicio" clase="m-hablar"/><${Seg} etiqueta="Qué practicar" ops=${[['palabras', 'Palabras'], ['frases', 'Frases'], ['calle', 'Calle'], ['traba', 'Difícil']]} valor=${q} cambia=${otra}/>
    <div class="sombra"><${Frase} t=${x.en} clase="en"/><${Fonema} w=${x.en}/><p>${x.es}</p><div class="botones centro"><${Voz} t=${x.en} txt="Escuchar"/><button class="voz" onClick=${() => decir(x.en, .55)}>Despacio</button></div>${/\s/.test(x.en) && html`<p class="gris">Toca cualquier palabra para oírla y ver cómo se dice.</p>`}</div>
    ${r && html`<div role="status"><h2 class=${r.nota >= .75 ? 'bien' : 'fallo'}>${r.nota >= .95 ? 'Se te entiende perfecto' : r.nota >= .75 ? 'Se te entiende bien' : 'Aún no se entiende todo'}</h2><p>El teléfono ha oído: <b lang="en">${r.t}</b></p></div>${r.nota < 1 && html`<${Frase} t=${x.en} W=${r.W} clase="en"/>`}${mal.map(p => html`<${Una} key=${p.w} w=${p.w} oyo=${p.oyo}/>`)}`}
    <${PorPartes} t=${x.en}/>
    <div class="campos"><${Habla} key=${x.en + !!r} listo=${oido} dice=${x.en} txt=${r ? 'Repetir' : 'Hablar'}/>
      <${MiVoz} t=${x.en}/><button class="blanco" onClick=${() => otra()}>Otra</button></div>
    <p class="gris">Mide si se te entiende, no tu acento. Tu grabación no sale de este dispositivo y se borra sola si no la guardas; el reconocimiento lo hace tu navegador, que puede usar su servicio en línea.</p><${Grabaciones}/>`;
}
