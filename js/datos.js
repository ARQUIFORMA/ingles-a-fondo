// CurriculumEngine: carga data/, crea tarjetas a partir de su id y arma sesiones.
// Ids: v:palabra · t:tiempo-forma · i:verbo · f:C001 · p:ship-sheep · j:gonna (calle) · w:texto.n (error de un texto) · d:charla.n (turno de conversación) · r:regla.n · x:n (elegir tiempo) · l:lectura.n (frase leída)
import { CURSO } from './idioma.js';
import { plano } from './texto.js';
import { TIEMPOS, FORMAS } from './tiempos.js';
import { vence, recuerdo } from './srs.js';
export const vinculo = {}; // almacen.js deja aquí el estado para las fichas de textos
export const foto = w => 'img/' + w.toLowerCase().replace(/ /g, '-').replace(/[',]/g, '').replace(/é/g, 'e') + '.webp';
const CONCRETO = /^(comida|fruta|bebida|casa|ropa|cuerpo|animales|naturaleza|transporte|cocina)$/;
export const NIV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const PILARES = ['', 'Fonética y escucha', 'Léxico y chunks', 'Gramática', 'Trampas del español', 'Cortesía y registro', 'Producción', 'Cultura y subtexto'];
const NS = [['Supervivencia guiada', 1000, 'saludar|pedir|deletrear', 'Entender frases cortas y lentas.', 'Dar tus datos y pedir cosas simples.', 'Rellenar un formulario o una nota breve.', '«I have 25 years», «I am agree».'],
['Autonomía cotidiana', 2000, 'contar el pasado|hacer planes|comprar', 'Captar lo esencial en tiendas y viajes.', 'Contar qué hiciste y qué harás.', 'Escribir mensajes y correos simples.', 'Abusar del presente y confundir make con do.'],
['Independencia funcional', 3500, 'opinar|aclarar|narrar', 'Seguir la idea principal a ritmo normal.', 'Pedir aclaraciones y contar anécdotas.', 'Escribir textos conectados sobre temas conocidos.', 'Mezclar present perfect y pasado simple.'],
['Soltura y matiz', 5500, 'debatir|suavizar|cambiar de registro', 'Seguir una charla entre nativos con pocas pausas.', 'Debatir sin bloquearte y matizar.', 'Defender una postura en un correo o informe.', 'Sonar demasiado directo o literal.'],
['Dominio profesional', 9000, 'argumentar|resumir|captar ironía', 'Entender acentos variados y ritmo natural.', 'Argumentar con precisión y tacto.', 'Redactar textos largos con cohesión.', 'Arrastrar la sintaxis española en frases largas.'],
['Cerca de nativo', 16000, 'subtexto|humor|reformular al instante', 'Escuchar sin esfuerzo, incluso con ruido.', 'Calibrar cortesía, dureza e ironía.', 'Escribir con el tono exacto.', 'Forzar jerga fuera de lugar. «Nativo» aquí significa C2 funcional, no borrar tu acento.']];
export const D = {
  niveles: NIV.map((c, i) => Object.fromEntries('level_code,level_num,title_es,target_vocab_est,core_competencies_pipe,listening_goal_es,speaking_goal_es,writing_goal_es,native_gap_note_es'.split(',').map((k, j) => [k, [c, i + 1, ...NS[i]][j]]))),
  elige: [], charlas: [], reglas: [], temas: [], pal: new Map(), irr: {}, irrL: [], pares: [], calle: [], historias: [], serie: [], lecturas: [], glosa: {}, pistas: {}, ipa: {}, datos: [], prueba: [], base: [], frases: [],
  une(propias) { const m = new Map(D.base.map(u => [u.id, u])); propias.forEach(u => m.set(u.id, u)); D.frases = [...m.values()].sort((a, b) => NIV.indexOf(a.level) - NIV.indexOf(b.level)); }
};
const F = 'id,level,pilar,reg,chunk,en,es,trap,nota,link,opts,answer,formal,colo'.split(',');
export async function cargar() {
  const [te, di, ir, pa, fr, ca, hi, da, pr, sf, ch, rg, el, se, le, ip] = await Promise.all(['temas.txt', 'dic.tsv', 'irregulares.txt', 'pares.txt', 'frases.tsv', 'calle.txt', 'historias.txt', 'datos.txt', 'prueba.txt', 'sinfoto.txt', 'charlas.txt', 'reglas.txt', 'elige.txt', 'serie.txt', 'lecturas.txt', 'ipa.txt'].map(async f => { const r = await fetch(CURSO.datos + f); if (!r.ok) throw Error(f); return (await r.text()).trim(); }));
  let t; for (const l of te.split('\n')) {
    if (l[0] === '#') { const [id, n, e] = l.slice(1).split('|'); D.temas.push(t = { id, n, e, w: [] }); }
    else for (const x of l.split(';')) { const [w, es, em] = x.split('='); if (!D.pal.has(w)) { D.pal.set(w, { w, es, em: em || '', tema: t.id }); t.w.push(w); } }
  }
  for (const l of di.split('\n')) { const [w, es, lv, ipa, cat, fam, auto] = l.split('\t'), o = D.pal.get(w) || { w, es, em: '', tema: '' }; Object.assign(o, { lv, ipa: ipa || '', cat: cat || '', fam: fam ? fam.split(',') : [], auto: !!auto }); D.pal.set(w, o); }
  const sin = new Set(sf.split('|')); for (const o of D.pal.values()) if (o.tema && !sin.has('*') && !sin.has(o.w)) { o.foto = foto(o.w); o.concreto = CONCRETO.test(o.tema); }
  D.calle = ca.split('\n').map(l => { const [w, lv, tipo, reg, full, es, ex, exes] = l.split('|'); return { w, lv, tipo, reg, full, es, ex, exes }; });
  [D.historias, D.serie] = [hi, se].map(x => x.split('\n').map(l => { const [a, q] = l.split('|?'), [lv, t, e, ...f] = a.split('|'), [pr, ...ops] = q.split('|').map(x => x.split('=')); return { lv, t, e, f: f.map(x => x.split('=')), q: pr[0], qes: pr[1], ops: ops.map(o => o[0]), oes: Object.fromEntries(ops) }; }));
  D.datos = da.split('\n').map(l => { const [e, t, en] = l.split('|'); return { e, t, en }; });
  // Conversaciones: «<» habla la otra persona, «>» te toca: qué decir | modelos | pista | ideas clave.
  for (const l of ch.split('\n')) {
    if (l[0] === '%') { D.pistas = Object.fromEntries(l.slice(1).split(';').map(x => x.split('='))); continue; }
    if (l[0] === '#') { const [id, lv, t, me, sit, em] = l.slice(1).split('|'); D.charlas.push({ id, lv, t, me: me.split(','), sit, em, el: [], yo: [] }); continue; }
    const c = D.charlas.at(-1); if (l[0] === '<') c.el.push(l.slice(2).split(' = ')); else { const [es, m, pista, k] = l.slice(2).split(' | '); c.yo.push({ es, m: m.split(' / '), pista, k: k.split(';').map(x => { const [n, a] = x.split(':'); return [n, a.split(',')]; }) }); }
  }
  // Elegir el tiempo: nivel|tiempo|frase con ___|buena=es|otra=es|otra=es|por qué. El id es el orden: añade al final.
  D.elige = el.split('\n').map(l => { const [lv, T, f, ...o] = l.split('|'), por = o.pop(); return { lv, T, f, por, ops: o.map(x => { const i = x.indexOf('='), w = x.slice(0, i), p = w.split(' … '); let k = 0; return { w, es: x.slice(i + 1), en: f.replace(/___/g, () => p[k++]) }; }) }; });
  // Reglas: ejercicios con hueco «[x]» o «mal>bien».
  for (const l of rg.split('\n')) {
    if (l[0] === '#') { const [id, lv, tipo, t, p, eg, ...b] = l.slice(1).split('|'), [ej, ejes] = eg.split('='); D.reglas.push({ id, lv, tipo: tipo.split(','), t, p, ej, ejes, busca: new RegExp(b.join('|'), 'i'), e: [] }); continue; }
    const i = l.lastIndexOf('='), a = l.slice(0, i), es = l.slice(i + 1), h = /^(.*?)\[(.+?)\](.*)$/.exec(a); D.reglas.at(-1).e.push(h ? { en: h[1] + h[2] + h[3], es, h: { index: h[1].length, 1: '', 2: h[2] }, sol: h[2] } : { mal: a.split('>')[0], en: a.split('>')[1], es });
  }
  // Lecturas: primera línea, glosario «%palabra=es;…» (manda sobre el diccionario). «#id|nivel|tema|título|título en español|emoji|nota», «##capítulo=es» y una frase por línea.
  for (const l of le.split('\n')) { if (l[0] === '%') D.glosa = Object.fromEntries(l.slice(1).split(';').map(x => x.split('='))); else if (l.startsWith('##')) { const [t, es] = l.slice(2).split('='); D.lecturas.at(-1).caps.push({ t, es, i: D.lecturas.at(-1).f.length }); } else if (l[0] === '#') { const [id, lv, tema, t, tes, e, nota] = l.slice(1).split('|'); D.lecturas.push({ id, lv, tema, t, tes, e, nota, caps: [], f: [] }); } else D.lecturas.at(-1).f.push(l.split('=')); }
  D.ipa = Object.fromEntries(ip.split('\n').map(l => l.split('='))); // formas que no son entrada del diccionario
  D.prueba = pr.split('\n').map(l => { const [lv, q, ...ops] = l.split('|'); return { lv, q, ops }; });
  for (const o of D.pal.values()) { o.k = o.w.toLowerCase(); o.ke = plano(o.es || ''); }
  ir.split('\n').forEach((l, n) => l.replace('*', '').split(';').forEach(x => { const [b, pas, par, es, esPas, esPar] = x.split('|'); D.irr[b] = { b, pas, par, es, esPas, esPar, extra: n > 0 }; if (!n) D.irrL.push(b); }));
  D.pares = pa.split('\n').map(l => { const [a, b, n, ea, eb] = l.split('|'); return { a, b, n, ea, eb }; });
  D.base = fr.split('\n').map(l => { const c = l.split('\t'); return Object.fromEntries(F.map((k, i) => [k, c[i] || ''])); }); D.une([]);
}
export const aUnidad = u => { const ps = u.chunk.toLowerCase(); return { unit_id: 'P' + u.pilar, card_id: u.id, level_code: u.level, level_num: NIV.indexOf(u.level) + 1, strand: u.pilar, domain: PILARES[u.pilar], register: u.reg, accent_tag: u.acc || 'US|UK', chunk_en: u.chunk, example_en: u.en, example_es: u.es, literal_trap_es: u.trap, grammar_or_pragmatics_note: u.nota, phonetics_ipa: u.ipa || D.pal.get(ps)?.ipa || '', connected_speech_note: u.link, register_variants_pipe: u.formal || u.colo ? u.formal + '|' + u.colo : '', options_pipe: u.opts, answer_key: u.answer, prompt_es_to_en: u.pro || u.es, acceptable_paraphrases_pipe: u.par || '' }; };
export const deUnidad = o => { const [f, c] = (o.register_variants_pipe || '').split('|'); return { id: o.card_id, level: o.level_code, pilar: String(o.strand || 2), reg: o.register || 'neutro', chunk: o.chunk_en, en: o.example_en, es: o.example_es, trap: o.literal_trap_es || '', nota: o.grammar_or_pragmatics_note || '', link: o.connected_speech_note || '', opts: o.options_pipe || '', answer: o.answer_key, formal: f || '', colo: c || '', ipa: o.phonetics_ipa || '', acc: o.accent_tag || '', pro: o.prompt_es_to_en || '', par: o.acceptable_paraphrases_pipe || '' }; };

const nl = l => NIV.indexOf(l);
export function ficha(id) { // datos comunes de una tarjeta, o null si ya no existe
  const k = id[0], x = id.slice(2);
  if (k === 'v') { const p = D.pal.get(x); return p && { id, k, t: p.w, s: p.es, lv: p.lv || 'B1', pilar: 2, p }; }
  if (k === 't') { const [a, f] = x.split('-'), T = TIEMPOS.find(z => z.id === a); return T && FORMAS[f] ? { id, k, t: T.n, s: FORMAS[f], lv: T.l, pilar: 3, T, f } : null; }
  if (k === 'i') { const v = D.irr[x]; return v && { id, k, t: v.b, s: v.es, lv: 'A2', pilar: 3, v }; }
  if (k === 'f') { const u = D.frases.find(z => z.id === x); return u && { id, k, t: u.chunk, s: u.es, lv: u.level, pilar: +u.pilar, u }; }
  if (k === 'p') { const q = D.pares.find(z => z.a + '-' + z.b === x); return q && { id, k, t: q.a + ' / ' + q.b, s: q.ea + ' / ' + q.eb, lv: 'A2', pilar: 1, q }; }
  if (k === 'j') { const j = D.calle.find(z => z.w === x); return j && { id, k, t: j.w, s: j.es, lv: j.lv, pilar: 7, j }; }
  if (k === 'w') { const [a, n] = x.split('.'), t = vinculo.S?.textos.find(z => z.text_id === a), w = t && JSON.parse(t.errors_json || '[]')[n]; return w && w.fm ? { id, k, t: w.b, s: w.p, lv: t.level_code || 'B1', pilar: 6, w } : null; }
  if (k === 'd') { const [a, n] = x.split('.'), c = D.charlas.find(z => z.id === a), d = c?.yo[n]; return d ? { id, k, t: d.m[0], s: d.es, lv: c.lv, pilar: 6, d, c, n: +n } : null; }
  if (k === 'l') { const [a, n] = x.split('.'), L = D.lecturas.find(z => z.id === a), f = L?.f[n]; return f ? { id, k, t: f[0], s: f[1], lv: L.lv, pilar: 1, L } : null; }
  if (k === 'x') { const q = D.elige[x]; return q ? { id, k, t: q.ops[0].en, s: q.ops[0].es, lv: q.lv, pilar: 3, q } : null; }
  if (k === 'r') { const [a, n] = x.split('.'), R = D.reglas.find(z => z.id === a), q = R?.e[n]; return q ? { id, k, t: q.en, s: q.es, lv: R.lv, pilar: 3, R, q } : null; }
  return null;
}
export const ids = {
  v: (tema, lv) => D.temas.filter(t => !tema || t.id === tema).flatMap(t => t.w).filter(w => !lv || (D.pal.get(w).lv || 'B1') === lv).map(w => 'v:' + w),
  t: (g, lv) => TIEMPOS.filter(t => (!g || t.g === g || t.id === g) && (!lv || nl(t.l) <= nl(lv))).flatMap(t => Object.keys(FORMAS).map(f => 't:' + t.id + '-' + f)),
  i: () => D.irrL.map(b => 'i:' + b), p: () => D.pares.map(q => 'p:' + q.a + '-' + q.b),
  f: (lv, pi, reg) => D.frases.filter(u => (!lv || u.level === lv) && (!pi || u.pilar === String(pi)) && (!reg || u.reg === reg)).map(u => 'f:' + u.id),
  j: (tipo, lv) => D.calle.filter(j => (!tipo || j.tipo === tipo) && (!lv || nl(j.lv) <= nl(lv))).map(j => 'j:' + j.w),
  x: lv => D.elige.map((q, n) => (!lv || nl(q.lv) <= nl(lv)) && 'x:' + n).filter(Boolean),
  r: g => D.reglas.filter(r => !g || r.id === g).flatMap(r => r.e.map((_, n) => 'r:' + r.id + '.' + n)),
  todas: () => [...ids.x(), ...ids.r(), ...ids.j(), ...ids.v(), ...ids.t(), ...ids.i(), ...ids.f(), ...ids.p()]
};
export const baraja = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const vencidas = rev => Object.values(rev).filter(r => vence(r) && ficha(r.card_id)).sort((a, b) => recuerdo(a) - recuerdo(b)).map(r => r.card_id);
// Irregulares nuevos: primero los que más se usan y cinco por sesión, porque cada uno se aprende en cuatro pasos.
const FREC = 'go have be do say get make see come take know think give tell find put let keep leave feel bring buy eat drink write read speak run sit stand lose pay meet send sleep win begin break build choose cut drive fall forget hear hold learn lend mean sell sing spend swim teach throw understand wake wear'.split(' '), frec = i => i[0] === 'i' ? (FREC.indexOf(i.slice(2)) + 100) % 100 : 0;
// Primero lo vencido, luego lo nuevo y, si no queda, lo más débil.
export function sesion(lista, rev, n = 10) {
  const l = baraja(lista.filter(i => !rev[i]?.known)), due = l.filter(i => vence(rev[i])), nue = l.filter(i => !rev[i]?.reps).sort((a, b) => nl(ficha(a).lv) - nl(ficha(b).lv) || frec(a) - frec(b)).filter((x, k, L) => x[0] !== 'i' || L.slice(0, k).filter(y => y[0] === 'i').length < 5), resto = l.filter(i => rev[i]?.reps && !vence(rev[i])).sort((a, b) => rev[a].stability_days - rev[b].stability_days);
  return baraja([...due, ...nue, ...resto].slice(0, n));
}
export function aleatoria(rev, nivel, n = 12) {
  const cerca = l => { const a = l.filter(i => Math.abs(nl(ficha(i).lv) - nl(nivel)) <= 1); return a.length ? a : l; }, due = vencidas(rev).slice(0, 5), out = [...due];
  const cupo = [['v', ids.v(), 5], ['t', ids.t(), 3], ['f', ids.f(), 2], ['i', ids.i(), 1], ['p', ids.p(), 1]];
  for (const [, l, c] of cupo) out.push(...sesion(cerca(l).filter(i => !out.includes(i)), rev, c));
  return baraja(out.slice(0, Math.max(n, due.length)));
}
export function buscar(q, lv, max = 60) {
  q = plano(q.trim()); const r = [];
  for (const o of D.pal.values()) {
    if (!o.es || (lv && o.lv !== lv)) continue; if (!q) { r.push([o.em ? 8 : 9, o]); continue; }
    const es = o.ke.split(/[,;]\s*/); const p = o.k === q ? 0 : es.includes(q) ? 1 : o.k.startsWith(q) ? 2 : es.some(x => x.startsWith(q)) ? 3 : q.length > 2 && (o.k.includes(q) || o.ke.includes(q)) ? 4 : -1; if (p >= 0) r.push([p, o]);
  }
  r.sort((a, b) => a[0] - b[0] || a[1].k.length * !!q - b[1].k.length * !!q || (a[1].k < b[1].k ? -1 : 1)); return { n: r.length, l: r.slice(0, max).map(x => x[1]) };
}

// Lectura aproximada para hispanohablantes a partir de la IPA: bɪˈhaɪnd -> bi-JÁIND
const AP = [['tʃ', 'ch'], ['dʒ', 'dy'], ['aɪ', 'ai*'], ['aʊ', 'au*'], ['eɪ', 'ei*'], ['oʊ', 'ou*'], ['ɔɪ', 'oi*'], ['ɝ', 'er*'], ['ɚ', 'er*'], ['æ', 'a*'], ['ʌ', 'a*'], ['ə', 'a*'], ['ɑ', 'a*'], ['ɛ', 'e*'], ['e', 'e*'], ['ɪ', 'i*'], ['i', 'i*'], ['ɔ', 'o*'], ['o', 'o*'], ['ʊ', 'u*'], ['u', 'u*'], ['a', 'a*'], ['θ', 'z'], ['ð', 'd'], ['ʃ', 'sh'], ['ʒ', 'y'], ['ŋ', 'ng'], ['ɡ', 'g'], ['h', 'j'], ['j', 'y'], ['w', 'u'], ['z', 's'], ['ˌ', '']];
export function aprox(ipa) {
  if (!ipa) return ''; const T = []; let i = 0, ac = 0;
  while (i < ipa.length) { if (ipa[i] === 'ˈ') { ac = 1; i++; continue; } if (ipa[i] === ' ') { T.push([' ', 0]); i++; continue; } const m = AP.find(([a]) => ipa.startsWith(a, i)); T.push([m ? m[1] : ipa[i], ac]); ac = 0; i += m ? m[0].length : 1; }
  const V = T.map(x => x[0].includes('*')); let s = ''; const nv = V.filter(Boolean).length;
  for (let k = 0; k < T.length; k++) {
    if (!T[k][1] || nv < 2) { s += T[k][0]; continue; }
    let v = k; while (v < T.length && !V[v]) v++; let f = v + 1; while (f < T.length && !V[f] && T[f][0] !== ' ') f++; if (f < T.length && V[f] && f > v + 1) f -= f - v > 2 ? 1 : f - v - 1;
    let b = ''; for (let q = k; q < f; q++) b += q === v ? T[q][0].replace(/[aeiou]/, c => 'áéíóú'['aeiou'.indexOf(c)]) : T[q][0];
    s += (s && !s.endsWith(' ') ? '-' : '') + b.toUpperCase() + (f < T.length && T[f][0] !== ' ' ? '-' : ''); k = f - 1;
  }
  return s.replace(/\*/g, '').replace(/g(?=[eiéí])/g, 'gu').replace(/G(?=[EIÉÍ])/g, 'GU');
}

// Frases reales con esa palabra, cortas primero: [en, es]. Para verla y completarla en contexto.
export function frasesCon(w) { const h = new RegExp("(^|[^A-Za-z'-])(" + w.replace(/[^\w ]/g, '.') + ")(?![A-Za-z'-])", 'i'), L = []; for (const u of D.frases) L.push([u.en, u.es]); for (const l of D.lecturas) L.push(...l.f); for (const c of D.charlas) L.push(...c.el); return L.filter(x => x[1] && h.test(x[0])).sort((a, b) => a[0].length - b[0].length).slice(0, 6).map(([en, es]) => ({ en, es, h: h.exec(en) })); }
