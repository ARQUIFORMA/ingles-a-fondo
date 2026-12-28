// Usuarios y prueba de nivel adaptativa: empieza en B1 y sube o baja según aciertos.
import { html, useState, useEffect, Elige, ir, Ico, Avatar } from './ui.js';
import { S, A, uid, adulto } from './almacen.js';
import { D, ids, ficha, baraja, NIV } from './datos.js';
import { vacia, repasar } from './srs.js';
import { valeES } from './texto.js';
import { opNiv } from './pantallas.js';
const bloque = lv => { const g = baraja(D.prueba.filter(q => q.lv === lv)).slice(0, 3).map(q => ({ q: q.q, bien: q.ops[0], ops: baraja(q.ops) })), V = baraja(ids.v('', lv).map(i => ficha(i).p).filter(p => !p.auto)), [a, b, ...o] = V; return baraja([...g, { q: a.w, voc: 1, bien: a.es, ops: baraja([a, ...o.filter(x => x.es !== a.es).slice(0, 3)]).map(x => x.es) }, { q: b.w, voc: 1, esc: b.es }]); };
export function Prueba() {
  const [lv, setLv] = useState(2), [B, setB] = useState(() => bloque('B1')), [i, setI] = useState(0), [ok, setOk] = useState(0), [n, setN] = useState(0), [res, setRes] = useState(null), [techo, setT] = useState(null), [t, setX] = useState(''), q = B[i];
  const acaba = l => { setRes(l); A.savePerfil({ current_level_num: l + 1, placed: true }); };
  const sigue = bien => {
    const k = ok + (bien ? 1 : 0); setN(n + 1); setX(''); if (i < B.length - 1) { setOk(k); return setI(i + 1); }
    const va = l => { setLv(l); setB(bloque(NIV[l])); setI(0); setOk(0); };
    if (k >= 4 && lv === 5) return acaba(5); if (k >= 4) return techo !== null && lv + 1 >= techo ? acaba(lv) : va(lv + 1);
    if (k === 3 || lv === 0) return acaba(lv); if (lv > 2) return acaba(lv - 1); setT(lv); va(lv - 1);
  };
  if (res !== null) { const x = D.niveles[res]; return html`<main class="pagina prueba"><div class="ancho-max"><div class="final"><div class="nivelazo">${NIV[res]}</div><h1>${x.title_es}</h1><p>${x.speaking_goal_es} ${x.listening_goal_es}</p><p class="gris">Es una estimación con ${n} preguntas. Puedes cambiarlo en Ajustes cuando quieras.</p><button class="negro ancho" onClick=${() => ir('feed')}>Empezar a practicar</button><button class="plano" onClick=${() => ir('inicio')}>Ver materias</button></div></div></main>`; }
  return html`<main class="pagina prueba"><div class="ancho-max"><header class="tit"><h1>Prueba de nivel</h1><button class="plano" onClick=${() => { A.savePerfil({ placed: true }); ir('inicio'); }}>Saltar</button></header><p class="gris">Pregunta ${n + 1}. Se adapta a ti: entre 5 y 20. Si no la sabes, dilo; adivinar da un nivel falso.</p>
    <h2 class="en" lang="en">${q.q.replace('___', '____')}</h2>${q.esc ? html`<form onSubmit=${e => { e.preventDefault(); if (t.trim()) sigue(valeES(t, q.esc).ok); }}><label for="pt">¿Qué significa? Escríbelo en español</label><input id="pt" type="text" autocomplete="off" autocapitalize="off" value=${t} onInput=${e => setX(e.target.value)}/><button class="negro">Siguiente</button></form>`
      : html`<p>${q.voc ? '¿Qué significa?' : 'Elige lo que falta'}</p><div class="opciones">${q.ops.map(o => html`<button key=${n + o} lang=${q.voc ? 'es' : 'en'} onClick=${() => sigue(o === q.bien)}>${o}</button>`)}</div>`}<button class="plano" onClick=${() => sigue(false)}>No la sé</button></div></main>`;
}
// Usuarios de prueba con historial inventado, para ver la app en marcha en distintos niveles.
const DEMO = [['p1', 'Lucía (prueba)', '🐣', 1, 40, 4, .62], ['p2', 'Marcos (prueba)', '🦊', 3, 140, 9, .7], ['p3', 'Elena (prueba)', '🦉', 5, 320, 21, .86]];
const MALAS = { t: [['He work from home every day.', 'He works from home every day.', 'tercera'], ['Did you went to the museum?', 'Did you visit the museum?', 'tiempo']], i: [['go, goed, goed', 'go, went, gone', 'irregular']], f: [['I am agree with you.', 'I agree with you.', 'trampa'], ['It depends of you.', 'It depends on you.', 'prep']] };
export function siembra() {
  for (const [u, nombre, emoji, niv, n, dias, tino] of DEMO) {
    let s = n * 7919; const az = () => (s = s * 16807 % 2147483647) / 2147483647, rev = {}, log = [], hoy = Date.now(), pool = [...ids.v().filter(i => NIV.indexOf(ficha(i).lv) < niv), ...ids.t('', NIV[niv - 1]), ...ids.f().filter(i => NIV.indexOf(ficha(i).lv) < niv), ...ids.i()].map(i => [az(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, n);
    pool.forEach((id, k) => { let r = vacia(id), t = hoy - (dias - k % dias) * 864e5 + az() * 36e5; for (let v = 0; v < 3 && t < hoy; v++) { const ok = az() < tino, f = ficha(id), m = MALAS[f.k]; r = repasar(r, ok ? 3 : 1, t); const x = !ok && m ? m[k % m.length] : null; log.push({ attempt_id: u + k + '-' + v, card_id: id, mode: 'escribe', correct: ok, self_score: ok ? 3 : 1, user_input: ok ? '' : x ? x[0] : '', expected: ok ? '' : x ? x[1] : f.k === 'v' ? f.p.w : f.t, error_type: ok ? '' : x ? x[2] : 'vocab', response_ms: 6000 + az() * 9000 | 0, created_at: new Date(t).toISOString() }); t += Math.max(1, r.interval_days) * 864e5; } rev[id] = r; });
    log.sort((a, b) => a.created_at < b.created_at ? -1 : 1); const d = new Date(hoy - 864e5), dia = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    A.usuario(u, { perfil: { ...A.perfilDe(u), profile_id: u, display_name: nombre, emoji, current_level_num: niv, xp: log.filter(x => x.correct).length * 12, streak_days: dias, last_active_date: dia, best_combo: 4 + niv * 3, placed: true }, rev, log });
  }
}
const EMO = ['🦊', '🐼', '🦁', '🐙', '🦄', '🐸', '🚀', '🎸', '🌵', '🍕', '⚽', '👑'];
export function Entrada() {
  const sin = !S.usuarios.length, [u, setU] = useState(S.uid), [nuevo, setN] = useState(sin || location.hash === '#nuevo'), [nom, setNom] = useState(nuevo ? '' : S.perfil.display_name || 'Arquiforma'), [cl, setCl] = useState(''), [pis, setPis] = useState(''), [ayuda, setAy] = useState(false), pide = !nuevo && A.conClave(u), [em, setEm] = useState('🐼'), [lv, setLv] = useState('prueba'), [mal, setMal] = useState('');
  const limpia = () => { setCl(''); setMal(''); setAy(false); }, elige = x => { limpia(); setU(x); setN(false); setNom(A.perfilDe(x).display_name || 'Arquiforma'); };
  const entra = async e => {
    e.preventDefault(); const n = nom.trim(); if (!n) return setMal('Escribe un nombre para entrar.');
    if (nuevo && cl && cl.length < 4) return setMal('La clave necesita al menos 4 letras o números. Déjala vacía si no quieres clave.'); if (nuevo && cl && pis.toLowerCase().includes(cl.toLowerCase())) return setMal('La pista no puede contener la clave.');
    if (nuevo) { const id = 'u' + uid(); A.usuario(id, { perfil: { ...A.perfilDe(id), profile_id: id, display_name: n, emoji: em, current_level_num: lv === 'prueba' ? 1 : NIV.indexOf(lv) + 1, placed: lv !== 'prueba' } }); if (cl) await A.ponClave(cl, pis.trim(), id); await A.loadAll(id); A.entrar(true); return ir(lv === 'prueba' ? 'prueba' : 'inicio'); }
    if (pide && !await A.abre(u, cl)) { setAy(true); setCl(''); return setMal('Esa no es la clave de este usuario. Prueba otra vez.'); }
    await A.loadAll(u); if (S.perfil.display_name !== n) A.savePerfil({ display_name: n }); A.entrar(true); ir('inicio');
  };
  return html`<main class="entrada"><div class="portada"><h1>Tu inglés</h1><p>${sin ? 'Crea tu usuario y empieza. Es gratis y sin correo.' : '¿Quién practica hoy?'}</p>${!sin && html`<div class="usuarios">${S.usuarios.map(x => { const p = A.perfilDe(x); return html`<button key=${x} type="button" aria-pressed=${!nuevo && x === u} onClick=${() => elige(x)}><${Avatar} p=${p}/><b>${p.display_name || 'Arquiforma'}</b><small>${p.placed ? NIV[p.current_level_num - 1] : 'Tú'}</small></button>`; })}<button type="button" aria-pressed=${nuevo} onClick=${() => { limpia(); setN(true); setNom(''); }}><i class="inicial" aria-hidden="true"><${Ico} n="mas"/></i><b>Nuevo</b></button></div>`}</div>
    <form onSubmit=${entra}><label for="usuario">Usuario</label><input id="usuario" type="text" autocomplete="username" value=${nom} onInput=${e => { setNom(e.target.value); setMal(''); }}/>${(nuevo || pide) && html`<label for="clave">Clave${nuevo ? ' (opcional)' : ''}</label><input id="clave" type="password" autocomplete=${nuevo ? 'new-password' : 'current-password'} value=${cl} onInput=${e => { setCl(e.target.value); setMal(''); }}/>`}${nuevo && cl && html`<label for="pista">Pista por si la olvidas (opcional)</label><input id="pista" type="text" autocomplete="off" value=${pis} onInput=${e => setPis(e.target.value)}/>`}${ayuda && html`<p class="gris">${pide?.pista ? 'Pista: ' + pide.pista : 'No dejaste pista. La clave no se puede recuperar.'}</p>`}${mal && html`<p class="fallo" role="alert">${mal}</p>`}
      ${nuevo && html`${!adulto() && html`<div class="emos" role="group" aria-label="Tu icono">${EMO.map(x => html`<button type="button" key=${x} aria-pressed=${x === em} onClick=${() => setEm(x)}>${x}</button>`)}</div>`}<${Elige} id="nivel" etiqueta="Nivel" valor=${lv} ops=${[['prueba', 'Hacer la prueba de nivel', 'Unos 3 minutos'], ...opNiv()]} cambia=${setLv}/>`}<button class="negro">${nuevo ? 'Crear y entrar' : 'Entrar'}</button><p class="gris">Tu progreso se guarda solo en este dispositivo. La clave evita que otra persona entre por error con tu usuario; no cifra los datos. No uses la de otros sitios.</p></form></main>`;
}
