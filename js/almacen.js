// StorageAdapter: única puerta a los datos del usuario. Para Google Sheets, reescribe solo este archivo.
import { hueco } from './texto.js';
import { vacia, diaDe, mas } from './srs.js';
import { D, aUnidad, deUnidad, vinculo } from './datos.js';
const NS = 'ingles.v2.', mem = {}, CL = ['perfil', 'rev', 'log', 'dia', 'listas', 'propias', 'pref', 'textos', 'clave'];
// Cada usuario tiene sus claves; 'yo' es el original y no lleva prefijo.
const K = (k, u = S.uid) => CL.includes(k) && u !== 'yo' ? u + '.' + k : k;
const lee = (k, d, u) => { k = K(k, u); try { const v = localStorage.getItem(NS + k); if (v != null) return JSON.parse(v); } catch (e) { } return mem[k] ?? d; };
const VAN = CL.filter(k => k !== 'clave'); let guarda = () => { }; export const alGuardar = f => { guarda = f; };
const pon = (k, v, u) => { if (VAN.includes(k) && (!u || u === S.uid)) guarda(k); k = K(k, u); mem[k] = v; try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { if (/log$/.test(k) && v.length > 400) return pon('log', S.log = v.slice(-v.length >> 1), u); S.sinDisco = true; } };
// Clave de usuario: se guarda su huella (PBKDF2), nunca la clave. Separa perfiles en un aparato compartido; no cifra los datos.
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const huella = async (c, sal) => { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(c), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 150000 }, k, 256)); };
export const COLS = {
  UserProfile: 'profile_id,display_name,cefr_target,current_level_num,primary_accent,daily_goal_min,streak_days,last_active_date,focus_domains_pipe,emoji,xp,best_combo,best_rush,placed',
  LevelsSpec: 'level_code,level_num,title_es,target_vocab_est,core_competencies_pipe,listening_goal_es,speaking_goal_es,writing_goal_es,native_gap_note_es',
  Units: 'unit_id,card_id,level_code,level_num,strand,domain,register,accent_tag,chunk_en,example_en,example_es,literal_trap_es,grammar_or_pragmatics_note,phonetics_ipa,connected_speech_note,register_variants_pipe,options_pipe,answer_key,prompt_es_to_en,acceptable_paraphrases_pipe',
  ReviewState: 'card_id,reps,lapses,interval_days,stability_days,ease_or_difficulty,due_at,last_seen_at,last_grade,skill_breakdown_pipe,personal_note,saved_deep,trap_flagged,known',
  AttemptLog: 'attempt_id,card_id,mode,correct,self_score,user_input,response_ms,created_at,expected,error_type',
  SkillJournal: 'entry_id,date_iso,level_code,strand,reflection_es,audio_self_check_note,mistake_pattern',
  TextLog: 'text_id,created_at,level_code,prompt,original_text,corrected_text,errors_json',
  Lists: 'list_id,name,words_pipe'
};
for (const k in COLS) COLS[k] = COLS[k].split(',');
const CLAVE = { Units: 'card_id', ReviewState: 'card_id', AttemptLog: 'attempt_id', SkillJournal: 'entry_id', Lists: 'list_id', TextLog: 'text_id' };
const NUM = /^(level_num|current_level_num|daily_goal_min|streak_days|reps|lapses|interval_days|stability_days|ease_or_difficulty|last_grade|self_score|response_ms|target_vocab_est|xp|best_combo|best_rush)$/, BOOL = /^(saved_deep|trap_flagged|correct|known|placed)$/;
const PERFIL = { profile_id: 'yo', display_name: '', cefr_target: 'C2', current_level_num: 1, primary_accent: 'US', daily_goal_min: 10, streak_days: 0, last_active_date: '', focus_domains_pipe: '', emoji: '🦊', xp: 0, best_combo: 0, best_rush: 0, placed: false };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
// Estado vivo + suscripción mínima
export const S = { uid: 'yo', usuarios: [], textos: [], perfil: PERFIL, rev: {}, log: [], dia: [], listas: [], propias: [], pref: {}, dentro: false };
vinculo.S = S; const subs = new Set(); export const suscribe = f => { subs.add(f); return () => subs.delete(f); }; const avisa = () => subs.forEach(f => f());
const celda = v => { v = v == null ? '' : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v); if (/^[=+\-@]/.test(v) && isNaN(v)) v = "'" + v; return /[",;\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function deCSV(s) {
  s = s.replace(/^\ufeff/, ''); const h1 = s.split(/\r?\n/, 1)[0], sep = [',', ';', '\t'].sort((a, b) => h1.split(b).length - h1.split(a).length)[0], filas = []; let r = [], c = '', q = false;
  for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && !c) q = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c); filas.push(r); r = []; c = ''; } else if (x !== '\r') c += x; }
  if (c || r.length) { r.push(c); filas.push(r); }
  const h = (filas.shift() || []).map(x => x.trim()); return filas.filter(f => f.some(Boolean)).map(f => Object.fromEntries(h.map((k, i) => [k, f[i] ?? ''])));
}
const molde = (t, x) => { const o = {}; for (const k of COLS[t]) { let v = x[k]; if (v == null) continue; if (NUM.test(k)) { v = parseFloat(String(v).replace(',', '.')); if (!isFinite(v) || v < 0) v = 0; } else if (BOOL.test(k)) v = v === true || /^(true|verdadero|1|s[ií])$/i.test(v); else v = String(v).replace(/^'(?=[=+\-@])/, '').trim(); o[k] = v; } return o; };
const fecha = v => !isNaN(Date.parse(v));
const vale = {
  Units: o => { const u = deUnidad(o); return !!(u.id && /^(A1|A2|B1|B2|C1|C2)$/.test(u.level) && +u.pilar >= 1 && +u.pilar <= 7 && u.chunk && u.en && u.es && u.answer && hueco(u).test(u.en)); },
  ReviewState: o => !!o.card_id && (!o.reps || (fecha(o.due_at) && fecha(o.last_seen_at))), AttemptLog: o => !!(o.attempt_id && o.card_id && fecha(o.created_at)),
  SkillJournal: o => !!(o.entry_id && o.reflection_es), Lists: o => !!(o.list_id && o.name), TextLog: o => !!(o.text_id && o.original_text) && !!JSON.parse(o.errors_json || '[]')
};
const filas = t => ({ UserProfile: () => [S.perfil], LevelsSpec: () => D.niveles, Units: () => D.frases.map(aUnidad), ReviewState: () => Object.values(S.rev), AttemptLog: () => S.log, SkillJournal: () => S.dia, TextLog: () => S.textos, Lists: () => S.listas }[t]());
function mete(tablas) {
  let ok = 0, mal = 0;
  for (const t in COLS) {
    if (!Array.isArray(tablas[t]) || t === 'LevelsSpec') continue;
    const todo = tablas[t].filter(x => x && typeof x === 'object').map(x => molde(t, x));
    if (t === 'UserProfile') { if (todo[0]) { const p = todo[0]; A.savePerfil({ ...p, current_level_num: Math.min(6, Math.max(1, Math.round(p.current_level_num) || 1)), daily_goal_min: Math.min(120, Math.max(5, p.daily_goal_min || 10)), primary_accent: p.primary_accent === 'UK' ? 'UK' : 'US' }); ok++; } continue; }
    const b = todo.filter(vale[t]); mal += tablas[t].length - b.length; ok += b.length; if (!b.length) continue;
    if (t === 'Units') { const m = new Map(S.propias.map(u => [u.id, u])); b.forEach(o => { const u = deUnidad(o), base = D.frases.find(x => x.id === u.id); if (!base || JSON.stringify(aUnidad(base)) !== JSON.stringify(aUnidad(u))) m.set(u.id, u); }); S.propias = [...m.values()]; pon('propias', S.propias); D.une(S.propias); }
    else if (t === 'ReviewState') { b.forEach(o => { S.rev[o.card_id] = { ...vacia(o.card_id), ...o }; }); pon('rev', S.rev); }
    else { const k = { AttemptLog: 'log', SkillJournal: 'dia', Lists: 'listas', TextLog: 'textos' }[t], m = new Map(S[k].map(x => [x[CLAVE[t]], x])); b.forEach(o => m.set(o[CLAVE[t]], o)); S[k] = [...m.values()]; pon(k, S[k]); }
  }
  avisa(); return { ok, mal };
}
export const A = {
  async loadAll(u) {
    S.uid = u || lee('activo', 'yo'); S.usuarios = lee('usuarios', ['yo']); pon('activo', S.uid);
    Object.assign(S, { textos: lee('textos', []), perfil: { ...PERFIL, ...lee('perfil', {}) }, rev: lee('rev', {}), log: lee('log', []), dia: lee('dia', []), listas: lee('listas', []), propias: lee('propias', []), pref: { ritmo: 1, voz: '', nivel: '', sonido: true, dir: 'mix', elegir: true, foto: true, modo: 'adulto', tj: {}, feed: {}, ...lee('pref', {}) }, dentro: lee('dentro', false) });
    if (S.uid === 'yo' && !lee('perfil')) try { // progreso de la versión anterior
      const v = JSON.parse(localStorage.getItem('inglesafondo.v1.ReviewState') || '[]');
      v.forEach(r => { S.rev['f:' + r.card_id] = { ...vacia('f:' + r.card_id), ...r, card_id: 'f:' + r.card_id, personal_note: r.notes_personal || '', last_grade: r.last_grade === 3 ? 4 : r.last_grade }; });
      if (v.length) pon('rev', S.rev);
    } catch (e) { }
    D.une(S.propias); return S;
  },
  savePerfil(x) { S.perfil = { ...S.perfil, ...x }; pon('perfil', S.perfil); avisa(); },
  savePref(x) { S.pref = { ...S.pref, ...x }; pon('pref', S.pref); avisa(); },
  entrar(si) { S.dentro = si; pon('dentro', si); avisa(); },
  perfilDe: u => ({ ...PERFIL, ...lee('perfil', {}, u) }),
  usuario(u, datos) { for (const k in datos) pon(k, datos[k], u); if (!S.usuarios.includes(u)) { S.usuarios = [...S.usuarios, u]; pon('usuarios', S.usuarios); } avisa(); },
  borraUsuario(u) { import('./graba.js').then(m => m.borraVoces(u)); CL.forEach(k => { delete mem[K(k, u)]; try { localStorage.removeItem(NS + K(k, u)); } catch (e) { } }); S.usuarios = S.usuarios.filter(x => x !== u); pon('usuarios', S.usuarios); avisa(); },
  // Para la cuenta en línea (nube.js): todo el progreso de un usuario en un objeto, y cómo juntar dos copias.
  // Claro u oscuro: es del dispositivo, no de la cuenta. '' = como el sistema. Lo aplica `tema()` en index.html.
  tema: () => lee('tema', ''), ponTema(v) { pon('tema', v); window.tema?.(); avisa(); }, reportes: () => lee('reportes', []), ponReportes(L) { pon('reportes', L.slice(-30)); },
  cuenta: () => lee('cuenta', null), ponCuenta(c) { pon('cuenta', c); avisa(); }, sucio: (u = S.uid) => !!lee('sucio', {})[u], ponSucio(si, u = S.uid) { const s = lee('sucio', {}); if (!!s[u] !== !!si) { pon('sucio', { ...s, [u]: !!si }); } },
  tieneDatos: u => (lee('log', [], u) || []).length > 0,
  vuelca: (u = S.uid) => Object.fromEntries(VAN.map(k => [k, lee(k, null, u)]).filter(x => x[1] != null)),
  fusiona(d) {
    const une = (a, b, k, f) => { const m = new Map((b || []).map(x => [x[k], x])); (a || []).forEach(x => m.set(x[k], x)); const L = [...m.values()]; return f ? L.sort((x, y) => String(x[f]) < String(y[f]) ? -1 : 1) : L; }, rev = { ...d.rev }, cu = r => r.mod || Date.parse(r.last_seen_at) || 0;
    for (const i in S.rev) if (!rev[i] || cu(S.rev[i]) >= cu(rev[i])) rev[i] = S.rev[i];
    const p = d.perfil || {}, q = S.perfil, may = (p.xp || 0) > (q.xp || 0) ? { ...q, ...p } : { ...p, ...q }, u = d.pref || {};
    for (const k of ['xp', 'best_combo', 'best_rush']) may[k] = Math.max(p[k] || 0, q[k] || 0); const fijar = { ...u.fijar }; for (const i in S.pref.fijar) if ((S.pref.fijar[i].m || 0) >= (fijar[i]?.m || 0)) fijar[i] = S.pref.fijar[i];
    const lec = { ...u.lec }; for (const i in S.pref.lec) if (!lec[i] || (S.pref.lec[i].t || 0) >= (lec[i].t || 0)) lec[i] = S.pref.lec[i];
    Object.assign(S, { rev, perfil: may, log: une(S.log, d.log, 'attempt_id', 'created_at').slice(-5000), textos: une(S.textos, d.textos, 'text_id', 'created_at').reverse().slice(0, 200), dia: une(S.dia, d.dia, 'entry_id', 'date_iso').reverse(), listas: une(S.listas, d.listas, 'list_id'), propias: une(S.propias, d.propias, 'id'), pref: { ...u, ...S.pref, lec, fijar, retos: Math.max(u.retos || 0, S.pref.retos || 0), serie: (u.serie?.n || 0) > (S.pref.serie?.n || 0) ? u.serie : S.pref.serie } });
    VAN.forEach(k => pon(k, S[k])); D.une(S.propias); avisa();
  },
  // Palabras que se están fijando: r = rondas hechas (4 = fijada, -1 = quitada), t = cuándo toca, m = último cambio.
  fijar(id, x) { A.savePref({ fijar: { ...S.pref.fijar, [id]: { r: 0, t: 0, ...S.pref.fijar?.[id], ...x, m: Date.now() } } }); },
  conClave: u => lee('clave', null, u),
  async ponClave(c, pista = '', u = S.uid) { if (!c) return pon('clave', null, u), avisa(); const sal = hex(crypto.getRandomValues(new Uint8Array(12))); pon('clave', { sal, h: await huella(c, sal), pista }, u); avisa(); },
  async abre(u, c) { const k = lee('clave', null, u); return !k || k.h === await huella(c, k.sal); },
  vacio() { S.usuarios = []; pon('usuarios', []); },
  sembrado: () => !!lee('usuarios'),
  marca(id, x) { this.saveReview({ ...(S.rev[id] || vacia(id)), ...x }); },
  saveTexto(t) { S.textos = [t, ...S.textos.filter(x => x.text_id !== t.text_id)].slice(0, 200); pon('textos', S.textos); avisa(); },
  puntos(n, combo) { this.savePerfil({ xp: (S.perfil.xp || 0) + n, best_combo: Math.max(S.perfil.best_combo || 0, combo || 0) }); },
  fixAttempt(id, x) { S.log = S.log.map(a => a.attempt_id === id ? { ...a, ...x } : a); pon('log', S.log); avisa(); },
  saveReview(r) { S.rev = { ...S.rev, [r.card_id]: { ...r, mod: Date.now() } }; pon('rev', S.rev); avisa(); },
  logAttempt(a) {
    const id = uid(); S.log = [...S.log, { attempt_id: id, self_score: 0, expected: '', error_type: '', user_input: '', response_ms: 0, created_at: new Date().toISOString(), ...a }].slice(-5000); pon('log', S.log);
    const h = diaDe(Date.now()), p = S.perfil; if (p.last_active_date !== h) this.savePerfil({ last_active_date: h, streak_days: p.last_active_date === diaDe(mas(Date.now(), -1)) ? p.streak_days + 1 : 1 }); else avisa(); return id;
  },
  saveJournal(e) { S.dia = [{ entry_id: uid(), date_iso: diaDe(Date.now()), audio_self_check_note: '', mistake_pattern: '', ...e }, ...S.dia]; pon('dia', S.dia); avisa(); },
  delJournal(id) { S.dia = S.dia.filter(x => x.entry_id !== id); pon('dia', S.dia); avisa(); },
  saveLista(l) { S.listas = S.listas.some(x => x.list_id === l.list_id) ? S.listas.map(x => x.list_id === l.list_id ? l : x) : [...S.listas, l]; pon('listas', S.listas); avisa(); },
  delLista(id) { S.listas = S.listas.filter(x => x.list_id !== id); pon('listas', S.listas); avisa(); },
  addPalabras(id, ws) { const l = S.listas.find(x => x.list_id === id); this.saveLista({ ...l, words_pipe: [...new Set([...l.words_pipe.split('|').filter(Boolean), ...ws])].join('|') }); },
  exportCSV: t => '\ufeff' + [COLS[t].join(','), ...filas(t).map(r => COLS[t].map(k => celda(r[k])).join(','))].join('\r\n'),
  exportJSON: () => JSON.stringify({ schema: 'ingles.v2', exported_at: new Date().toISOString(), ...Object.fromEntries(Object.keys(COLS).map(t => [t, t === 'Units' ? S.propias.map(aUnidad) : filas(t)])) }),
  importJSON(txt) { const d = JSON.parse(txt); if (!Object.keys(COLS).some(t => Array.isArray(d?.[t]))) throw Error(); return mete(d); },
  importCSV(txt) { const f = deCSV(txt), h = Object.keys(f[0] || {}), t = h.includes('example_en') ? 'Units' : h.includes('attempt_id') ? 'AttemptLog' : h.includes('stability_days') ? 'ReviewState' : h.includes('text_id') ? 'TextLog' : h.includes('entry_id') ? 'SkillJournal' : h.includes('words_pipe') ? 'Lists' : 0; if (!t) throw Error(); return mete({ [t]: f }); },
  resetDemo() { ['rev', 'log', 'dia', 'listas', 'propias', 'textos'].forEach(k => { delete mem[K(k)]; try { localStorage.removeItem(NS + K(k)); } catch (e) { } }); Object.assign(S, { rev: {}, log: [], dia: [], listas: [], propias: [], textos: [] }); pon('rev', {}); this.savePerfil({ xp: 0, best_combo: 0, best_rush: 0, streak_days: 0, last_active_date: '' }); D.une([]); avisa(); }
};

// Dos aspectos: 'adulto' (por defecto, sin emojis) e 'infantil' (el original de colores).
export const adulto = () => S.pref.modo !== 'infantil';
export const emo = e => adulto() ? '' : e + ' ';
