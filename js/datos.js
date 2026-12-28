// CurriculumEngine: carga data/, crea tarjetas a partir de su id y arma sesiones.
// Ids: v:palabra · t:tiempo-forma · i:verbo · f:C001 · p:ship-sheep
import { plano } from './texto.js';
import { TIEMPOS, FORMAS } from './tiempos.js';
import { vence, recuerdo } from './srs.js';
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
  temas: [], pal: new Map(), irr: {}, irrL: [], pares: [], base: [], frases: [],
  une(propias) { const m = new Map(D.base.map(u => [u.id, u])); propias.forEach(u => m.set(u.id, u)); D.frases = [...m.values()].sort((a, b) => NIV.indexOf(a.level) - NIV.indexOf(b.level)); }
};
const F = 'id,level,pilar,reg,chunk,en,es,trap,nota,link,opts,answer,formal,colo'.split(',');
export async function cargar() {
  const [te, di, ir, pa, fr] = await Promise.all(['temas.txt', 'dic.tsv', 'irregulares.txt', 'pares.txt', 'frases.tsv'].map(async f => { const r = await fetch('data/' + f); if (!r.ok) throw Error(f); return (await r.text()).trim(); }));
  let t; for (const l of te.split('\n')) {
    if (l[0] === '#') { const [id, n, e] = l.slice(1).split('|'); D.temas.push(t = { id, n, e, w: [] }); }
    else for (const x of l.split(';')) { const [w, es, em] = x.split('='); if (!D.pal.has(w)) { D.pal.set(w, { w, es, em: em || '', tema: t.id }); t.w.push(w); } }
  }
  for (const l of di.split('\n')) { const [w, es, lv, ipa, cat, fam, auto] = l.split('\t'), o = D.pal.get(w) || { w, es, em: '', tema: '' }; Object.assign(o, { lv, ipa: ipa || '', cat: cat || '', fam: fam ? fam.split(',') : [], auto: !!auto }); D.pal.set(w, o); }
  for (const o of D.pal.values()) { o.k = o.w.toLowerCase(); o.ke = plano(o.es || ''); }
  ir.split('\n').forEach((l, n) => l.replace('*', '').split(';').forEach(x => { const [b, pas, par, es] = x.split('|'); D.irr[b] = { b, pas, par, es, extra: n > 0 }; if (!n) D.irrL.push(b); }));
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
  return null;
}
export const ids = {
  v: (tema, lv) => D.temas.filter(t => !tema || t.id === tema).flatMap(t => t.w).filter(w => !lv || (D.pal.get(w).lv || 'B1') === lv).map(w => 'v:' + w),
  t: (g, lv) => TIEMPOS.filter(t => (!g || t.g === g || t.id === g) && (!lv || nl(t.l) <= nl(lv))).flatMap(t => Object.keys(FORMAS).map(f => 't:' + t.id + '-' + f)),
  i: () => D.irrL.map(b => 'i:' + b), p: () => D.pares.map(q => 'p:' + q.a + '-' + q.b),
  f: (lv, pi, reg) => D.frases.filter(u => (!lv || u.level === lv) && (!pi || u.pilar === String(pi)) && (!reg || u.reg === reg)).map(u => 'f:' + u.id),
  todas: () => [...ids.v(), ...ids.t(), ...ids.i(), ...ids.f(), ...ids.p()]
};
export const baraja = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const vencidas = rev => Object.values(rev).filter(r => vence(r) && ficha(r.card_id)).sort((a, b) => recuerdo(a) - recuerdo(b)).map(r => r.card_id);
// Primero lo vencido, luego lo nuevo y, si no queda, lo más débil.
export function sesion(lista, rev, n = 10) {
  const l = baraja(lista), due = l.filter(i => vence(rev[i])), nue = l.filter(i => !rev[i]?.reps).sort((a, b) => nl(ficha(a).lv) - nl(ficha(b).lv)), resto = l.filter(i => rev[i]?.reps && !vence(rev[i])).sort((a, b) => rev[a].stability_days - rev[b].stability_days);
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
