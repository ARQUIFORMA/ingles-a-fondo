// Conversaciones guiadas: la app habla, tú respondes con tus palabras y al final se corrige todo junto.
import { valora, apunta, Informe } from './fluidez.js';
import { MiVoz } from './graba.js';
import { html, useState, useEffect, useRef, Ico, Voz, Cab, Elige, Interruptor, ir, practicar } from './ui.js';
import { S, A, adulto } from './almacen.js';
import { D, NIV } from './datos.js';
import { nivel } from './pantallas.js';
import { META } from './plan.js';
import { revisa } from './crear.js';
import { Habla } from './practica.js';
import { faltan, igual, limpio } from './texto.js';
import { prepara } from './traduce.js';
import { suena, callar, hayOido, tono } from './voz.js';
const frase = t => { t = t.trim(); t = t[0].toUpperCase() + t.slice(1); return /[.!?]$/.test(t) ? t : t + '.'; };
const PERDON = [['Sorry, I didn\'t quite get that. Could you say it again?', 'Perdona, no lo he entendido bien. ¿Me lo repites?'], ['Sorry, what do you mean exactly?', 'Perdona, ¿qué quieres decir exactamente?']];
export function Charlas({ id }) {
  const c = D.charlas.find(x => x.id === id), [me, setMe] = useState(''), [otra, setO] = useState(0); if (c) return html`<${Charla} key=${id + otra} c=${c} repetir=${() => setO(otra + 1)}/>`;
  const niv = NIV.indexOf(nivel()), hechas = new Set(S.log.map(a => a.card_id)), L = D.charlas.filter(x => !me || x.me.includes(me));
  return html`<${Cab} t="Conversaciones" sub="Responde con tus palabras, escribiendo o hablando. Los fallos se ven al final." atras="inicio" clase="m-charlas"/><${Elige} id="cm" etiqueta="Para" valor=${me} ops=${[['', 'Todas'], ...Object.entries(META).map(([k, v]) => [k, v[0]])]} cambia=${setMe}/>
    <div class="lista">${[...L].sort((a, b) => Math.abs(NIV.indexOf(a.lv) - niv) - Math.abs(NIV.indexOf(b.lv) - niv)).map(x => html`<button key=${x.id} onClick=${() => ir('charlas-' + x.id)}>${!adulto() && html`<i class="emo" aria-hidden="true">${x.em}</i>`}<span><b>${x.t}</b><small>${x.sit}</small></span><small>${hechas.has('c:' + x.id) ? 'Hecha, ' : ''}${x.lv}</small></button>`)}</div>
    <${Interruptor} id="cd" t="Ver también el español" sub="Lo que te dicen, en los dos idiomas" on=${S.pref.dos !== false} cambia=${v => A.savePref({ dos: v })}/><${Interruptor} id="co" t="Solo de oído" sub="Oculta lo que te dicen hasta que lo toques" on=${!!S.pref.oculta} cambia=${v => A.savePref({ oculta: v })}/>`;
}
function Bocadillo({ m }) {
  const [v, setV] = useState(S.pref.oculta && S.pref.sonido ? 0 : S.pref.dos !== false ? 2 : 1);
  if (m.yo) return html`<div class="boca yo"><p lang="en">${m.en}</p></div>`;
  return html`<div class="boca"><button aria-label=${v ? undefined : 'Mostrar lo que ha dicho'} onClick=${() => setV(v === 2 ? 1 : v + 1)}>${v ? html`<p lang="en">${m.en}</p>` : html`<p class="gris">Toca para leerlo</p>`}${v === 2 ? html`<p class="gris">${m.es}</p>` : v === 1 && html`<small>Ver traducción</small>`}</button><${Voz} t=${m.en}/></div>`;
}
function Charla({ c, repetir }) {
  const [i, setI] = useState(0), [M, setM] = useState([{ en: c.el[0][0], es: c.el[0][1] }]), [t, setT] = useState(''), [ay, setAy] = useState(0), [mal, setMal] = useState(null), [R, setR] = useState([]), [inf, setInf] = useState(null), t0 = useRef(Date.now()), q = c.yo[i], fin = i >= c.yo.length, desde = useRef(0), toque = useRef(0), med = useRef({}), ley = en => { desde.current = 0; suena(en).then(() => { desde.current = Date.now(); }); }, previas = useRef([]); useEffect(() => { ley(c.el[0][0]); return callar; }, []);
  useEffect(() => { const p = document.querySelector('.pagina'); p.scrollTo({ top: M.length > 1 && !inf ? p.scrollHeight : 0 }); }, [M.length, ay, !!mal, !!inf]);
  const avanza = (txt, voz, ok, msgs) => {
    A.logAttempt({ card_id: 'd:' + c.id + '.' + i, mode: voz ? 'di' : 'responde', correct: ok, self_score: ok ? 3 : 1, user_input: txt || '', expected: ok ? '' : q.m[0], error_type: ok ? '' : 'charla', response_ms: Math.min(6e4, Date.now() - t0.current) }); t0.current = Date.now(); if (ok) A.puntos(10);
    const [en, es] = c.el[i + 1]; setR([...R, { t: txt, voz, reac: voz && toque.current && !mal ? toque.current : 0, k: i, ok, limpio: ok && !mal && !ay }]); setM([...msgs, { en, es }]); setI(i + 1); setT(''); setAy(0); setMal(null); ley(en);
  };
  const di = (txt, voz) => {
    txt = txt.trim(); if (!txt) return; const f = faltan(q.k, txt), msgs = [...M, { yo: 1, en: txt }]; if (!f.length) { tono(1); return avanza(txt, voz, ay < 2, msgs); }
    const n = (mal?.n || 0) + 1, [en, es] = PERDON[(n - 1) % 2]; setMal({ n, f, t: txt, voz }); setM([...msgs, { en, es }]); setT(''); if (n > 1) setAy(2); ley(en);
  };
  // Al hablar: si una de las lecturas del micrófono se entiende, vale; si no, se deja escrita para corregirla.
  const oido = L => { if (!L) return setAy(2); const b = [...L].sort((x, y) => faltan(q.k, x).length - faltan(q.k, y).length)[0]; if (!faltan(q.k, b).length) di(b, true); else { setT(b); setMal({ n: mal?.n || 0, f: faltan(q.k, b), oido: 1 }); } };
  const acaba = async () => {
    A.logAttempt({ card_id: 'c:' + c.id, mode: 'charla', correct: true, response_ms: 3e4 }); const L = R.map((r, n) => ({ ...r, n })).filter(r => r.t); if (!L.length) return setInf({ E: [], L, fuente: 'propias', avisos: [], trad: [] }); setInf('espera'); prepara();
    let o = 0; const zonas = L.map(r => { const s = frase(r.t), z = { r, a: o, s }; o += s.length + 1; return z; }), txt = zonas.map(z => z.s).join('\n'), modelos = (c.yo.flatMap(y => y.m).join(' ') + ' ' + c.el.flat().join(' ')).toLowerCase();
    const x = await revisa(txt, 'Conversación: ' + c.t, c.lv, e => { const z = [...zonas].reverse().find(k => k.a <= e.o); return e.t === 'orto' && (z.r.voz || (e.m.trim().length > 1 && modelos.includes(e.m.toLowerCase()) && e.m.toLowerCase() !== e.b.toLowerCase())); }); const H = valora(R.map(r => ({ ...r, m: r.voz && med.current[r.k] })), c.yo, x.fuente === 'fallo' ? null : x.E.length); previas.current = apunta(c.id, H); setInf({ ...x, L: zonas, H });
  };
  if (inf === 'espera') return html`<${Cab} t=${c.t} atras="charlas"/><p role="status">Corrigiendo lo que has dicho…</p>`;
  if (inf) {
    const lim = R.filter(r => r.limpio).length, fallos = [...inf.E.map((e, k) => e.fm && 'w:' + inf.tid + '.' + k).filter(Boolean), ...R.map((r, n) => !r.ok && 'd:' + c.id + '.' + n).filter(Boolean)];
    return html`<${Cab} t=${lim === R.length ? 'Te has hecho entender siempre' : `Te has hecho entender a la primera en ${lim} de ${R.length}`} sub=${c.t} atras="charlas" clase="m-charlas"/>
      ${inf.fuente === 'fallo' && html`<p class="aviso">El corrector en línea no ha respondido. Estos son solo los fallos que detectan las reglas de la app.</p>`}
      ${fallos.length > 0 && html`<button class="negro ancho" onClick=${() => practicar(fallos, 'De la conversación', { prod: true })}>Practicar ${fallos.length === 1 ? 'el fallo' : 'los ' + fallos.length + ' fallos'}</button>`}
      <${Informe} H=${inf.H || []} a=${previas.current} voz=${R.some(r => r.voz)}/>
      <h2>Lo que has dicho</h2><div class="lista">${c.yo.map((y, n) => { const z = inf.L.find(k => (k.r || k).n === n), es = z && inf.trad.filter(([f, x]) => x && limpio(corr(z, inf.E)).includes(limpio(f))).map(x => x[1]).join(' '), E = z ? inf.E.filter(e => e.o >= z.a && e.o < z.a + z.s.length + 1) : []; return html`<div class="par" key=${n}><small>${y.es}</small>${z ? html`<p lang="en" class="partes">${trozos(z, E)}</p>` : html`<p class="gris">No respondiste.</p>`}${E.map((e, k) => html`<p key=${k} class="gris">${e.p}</p>`)}${es && html`<p>En español: ${es}</p>`}${(!z || !igual(z.s, y.m[0])) && html`<div class="modelo"><p><small>Una buena respuesta</small><b lang="en">${y.m[0]}</b></p><${Voz} t=${y.m[0]}/></div>`}</div>`; })}</div>
      ${inf.avisos.map(a => html`<p class="aviso" key=${a}>${a}</p>`)}<div class="dos"><button class="blanco" onClick=${repetir}>Repetirla</button><button class="blanco" onClick=${() => ir('charlas')}>Otra</button></div><button class="plano" onClick=${() => ir('inicio')}>Volver al inicio</button>
      <p class="gris">La app comprueba que estén las ideas clave y corrige la gramática; no juzga todo el sentido. ${S.pref.linea !== false ? 'La corrección usa LanguageTool, un servicio externo.' : ''}</p>`;
  }
  return html`<${Cab} t=${c.t} sub=${c.sit} atras="charlas" clase="m-charlas"/><div class="charla" role="log">${M.map((m, k) => html`<${Bocadillo} key=${k} m=${m}/>`)}</div>
    ${fin ? html`<div class="turno"><button class="negro ancho" onClick=${acaba}>Ver cómo ha ido</button></div>` : html`<div class="turno"><${MiVoz} t="charla" modelo=""/><p class="gris">Te toca (${i + 1} de ${c.yo.length})</p><p><b>${q.es}</b></p>
      ${mal && html`<p class="fallo" role="status">${mal.oido ? 'He oído lo de abajo. ' : ''}Falta: ${mal.f.join(', ')}.</p>`}${ay === 1 && html`<p class="pista" lang="en">${q.pista}</p>`}${ay > 1 && html`<div class="modelo"><p><small>Puedes decir</small><b lang="en">${q.m[0]}</b></p><${Voz} t=${q.m[0]}/></div>`}
      <form onSubmit=${e => { e.preventDefault(); di(t); }}><input id="ct" class="resp" type="text" lang="en" aria-label="Tu respuesta en inglés" placeholder="Tu respuesta en inglés" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck=${false} enterkeyhint="send" value=${t} onInput=${e => setT(e.target.value)}/><button class="negro">Enviar</button></form>
      ${hayOido && html`<div class="oral"><${Habla} key=${i + '-' + (mal?.n || 0)} listo=${oido} dice=${'charla'} solo toca=${() => { toque.current = desde.current ? (Date.now() - desde.current) / 1000 : 0; }} medida=${m => { med.current[i] = m; }}/></div>`}
      <button class="plano" onClick=${() => ay < 2 ? setAy(ay + 1) : avanza(mal?.t || '', mal?.voz, false, M)}>${ay === 0 ? 'Pista' : ay === 1 ? 'Ver una respuesta' : 'Seguir sin contestar'}</button></div>`}`;
}
const corr = (z, E) => E.filter(e => e.o >= z.a && e.o < z.a + z.s.length + 1).reverse().reduce((s, e) => s.slice(0, e.o - z.a) + e.b + s.slice(e.o - z.a + e.l), z.s);
function trozos(z, E) { const o = []; let p = 0; for (const e of E) { const a = e.o - z.a; o.push(z.s.slice(p, a)); if (e.m.trim()) o.push(html`<del>${e.m}</del> `); o.push(html`<ins>${e.b.trim()}</ins>`); p = a + e.l; } return [...o, z.s.slice(p)]; }
