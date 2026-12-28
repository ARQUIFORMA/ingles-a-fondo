// Plan del día: repasar, algo nuevo y una conversación. Se fija al abrir la app y se marca solo, según lo que practicas.
import { html, useEffect, Ico, Elige, ir, practicar, avisar } from './ui.js';
import { S, A, emo } from './almacen.js';
import { D, ids, ficha, NIV, vencidas, baraja } from './datos.js';
import { diaDe } from './srs.js';
import { prueba } from './reglas.js';
import { nuevas } from './feed.js';
import { tono } from './voz.js';
export const META = { general: ['Un poco de todo', ''], viajes: ['Viajar', 'viajes|transporte|ciudad|comida|hosteleria'], trabajo: ['Trabajo', 'oficina|dinero|tecnologia|profesiones|ideas'], social: ['Hablar con gente', 'emociones|caracter|ocio|familia|phrasal'], obra: ['Construcción y arquitectura', 'construccion|casa|oficina|ciudad'], hosteleria: ['Atender a huéspedes', 'hosteleria|comida|viajes|salud'] };
const nl = l => NIV.indexOf(l), meta = () => META[S.perfil.focus_domains_pipe] ? S.perfil.focus_domains_pipe : 'general';
const desde = t => new Set(S.log.filter(a => Date.parse(a.created_at) >= t).map(a => a.card_id));
export function arma() {
  const p = S.perfil, niv = p.current_level_num - 1, min = p.daily_goal_min, m = meta(), n = Math.max(3, Math.round(min * .6)), due = vencidas(S.rev);
  const pru = prueba(Math.max(5, Math.min(12, Math.round(min * .6)))), rep = due.filter(i => !pru.some(x => x.id === i)).slice(0, Math.max(5, min - pru.length));
  const T = META[m][1].split('|').filter(Boolean), pal = [...new Set([...nuevas('').filter(i => S.rev[i]?.saved_deep), ...baraja(T.flatMap(t => nuevas(t).filter(i => { const d = nl(ficha(i).lv) - niv; return d <= 0 && d >= -1; }))), ...nuevas('')])].slice(0, n);
  // Regla: la más alta de tu nivel que aún no has visto; si las has visto todas, la que menos dominas.
  const vista = r => ids.r(r.id).reduce((s, i) => s + (S.rev[i]?.stability_days || 0), 0), R = D.reglas.filter(r => nl(r.lv) <= niv).sort((a, b) => !!vista(a) - !!vista(b) || (vista(a) ? vista(a) - vista(b) : nl(b.lv) - nl(a.lv)))[0];
  const ult = c => { for (let i = S.log.length - 1; i >= 0; i--) if (S.log[i].card_id === 'c:' + c.id) return i; return -1; };
  const conv = [...D.charlas].sort((a, b) => (ult(a) - ult(b)) || (Math.abs(nl(a.lv) - niv) - Math.abs(nl(b.lv) - niv)) || (b.me.includes(m) - a.me.includes(m))).filter((c, i, L) => nl(c.lv) <= niv + 1 || i > L.length - 2).slice(0, Math.max(1, Math.ceil(min / 20))).map(c => c.id);
  return { d: diaDe(Date.now()), k: [p.current_level_num, m, min].join(), t: Date.now(), pru, rep, nue: [...pal, ...ids.r(R.id).slice(0, 3)], regla: R.id, conv };
}
let copia;
function actual() { const k = [S.perfil.current_level_num, meta(), S.perfil.daily_goal_min].join(), vale = p => p && p.d === diaDe(Date.now()) && p.k === k && p.u === S.uid; return vale(S.pref.plan) ? S.pref.plan : vale(copia) ? copia : copia = { ...arma(), u: S.uid }; }
export function Plan() {
  const p = actual(), h = desde(p.t), hecha = i => h.has(i) || S.rev[i]?.known || !ficha(i), falta = l => l.filter(i => !hecha(i)), rep = falta(p.rep), nue = falta(p.nue), pru = p.pru.filter(x => !hecha(x.id)), conv = p.conv.filter(c => !h.has('c:' + c)), R = D.reglas.find(r => r.id === p.regla), c = D.charlas.find(x => x.id === (conv[0] || p.conv[0]));
  const P = [...(p.pru.length ? [['Prueba de tus errores', pru.length ? `${p.pru.length} preguntas hechas con lo que has fallado` : 'Superada por hoy', !pru.length, () => practicar(pru, 'Prueba de tus errores', { plan: true })]] : []), ['Repasar', p.rep.length ? rep.length ? `${p.rep.length - rep.length} de ${p.rep.length} tarjetas` : 'Al día' : 'Hoy no toca nada', !rep.length, () => practicar(rep, 'Plan: repaso', { plan: true })],
    ['Algo nuevo', `${p.nue.length - 3} palabras y una regla: ${R.t}`, !nue.length, () => practicar(nue, 'Plan: algo nuevo', { plan: true })],
    ['Conversación', c.t + (p.conv.length > 1 ? ` (${p.conv.length - conv.length} de ${p.conv.length})` : ''), !conv.length, () => ir('charlas-' + c.id)]], sig = P.find(x => !x[2]), min = Math.max(1, Math.round((rep.length + pru.length) * .2 + nue.length * .4 + conv.length * 3));
  useEffect(() => { if (S.pref.plan !== p) A.savePref({ plan: p }); }, [p]);
  useEffect(() => { if (!sig && !p.fin) { A.savePref({ plan: { ...p, fin: true } }); A.puntos(30); tono(2); avisar('Plan de hoy completado: 30 puntos'); } }, [!sig]);
  return html`<section class="plan"><h2>Plan de hoy</h2><p class="gris">${sig ? `Te quedan unos ${min} min.` : 'Completado. Mañana, otro. Si te apetece más, tienes «Para ti».'}</p>
    <ol class="lista">${P.map(([t, s, ok, va], i) => html`<li key=${t}><button class=${ok ? 'hecho' : ''} disabled=${ok && t !== 'Conversación'} onClick=${va}><i class="paso">${ok ? html`<${Ico} n="ok"/>` : i + 1}</i><span><b>${t}</b><small>${s}</small></span>${ok ? html`<small>Hecho</small>` : html`<${Ico} n="sigue"/>`}</button></li>`)}</ol>
    ${sig && html`<button class="negro ancho" onClick=${sig[3]}>${sig === P[0] && !P.some(x => x[2]) ? 'Empezar el plan' : 'Seguir: ' + sig[0].toLowerCase()}</button>`}
    <${Elige} id="pm" etiqueta="Mi meta" valor=${meta()} ops=${Object.entries(META).map(([k, v]) => [k, v[0]])} cambia=${v => A.savePerfil({ focus_domains_pipe: v })}/></section>`;
}
