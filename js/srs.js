// Repetición espaciada. Notas: 1 Otra vez, 2 Difícil, 3 Bien, 4 Dominado.
export const DIA = 864e5;
export const diaDe = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const mas = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
const finDia = t => new Date(t).setHours(23, 59, 59, 999), lim = (x, a, b) => Math.min(b, Math.max(a, x));
export const vacia = id => ({ card_id: id, reps: 0, lapses: 0, interval_days: 0, stability_days: 0, ease_or_difficulty: 2.3, due_at: '', last_seen_at: '', last_grade: 0, skill_breakdown_pipe: '', personal_note: '', saved_deep: false, trap_flagged: false });
export function repasar(r, nota, t = Date.now()) {
  let S = r.stability_days, e = r.ease_or_difficulty; const nueva = !r.reps;
  const maduro = nueva ? 1 : lim((t - Date.parse(r.last_seen_at)) / DIA / Math.max(.5, S), 0, 1.5); // repasar antes de tiempo casi no alarga
  if (nota === 1) { S = nueva ? .5 : Math.max(.5, S * .3); e -= .2; }
  else if (nota === 2) { S = nueva ? 1 : Math.max(1, S * (1 + .2 * maduro)); e -= .1; }
  else if (nota === 3) S = nueva ? 3 : Math.max(1, S * (1 + (e - 1) * maduro));
  else { S = nueva ? 7 : Math.max(2, S * (1 + (e * 1.4 - 1) * maduro)); e += .08; }
  S = Math.min(365, S); const dias = nota === 1 ? 0 : Math.max(1, Math.round(S));
  return { ...r, reps: r.reps + 1, lapses: r.lapses + (nota === 1 ? 1 : 0), interval_days: dias, stability_days: +S.toFixed(2), ease_or_difficulty: +lim(e, 1.3, 2.8).toFixed(2), due_at: new Date(dias ? mas(t, dias) : t + 6e5).toISOString(), last_seen_at: new Date(t).toISOString(), last_grade: nota };
}
export const vence = (r, t = Date.now()) => !!r && !r.known && r.reps > 0 && Date.parse(r.due_at) <= finDia(t);
export const recuerdo = (r, t = Date.now()) => Math.pow(.9, Math.max(0, t - Date.parse(r.last_seen_at)) / DIA / Math.max(.5, r.stability_days));
export const dominada = r => !!r && (r.known || r.stability_days >= 21);
export const plazo = n => n < 1 ? 'en 10 min' : n === 1 ? 'mañana' : n < 60 ? 'en ' + n + ' días' : 'en ' + Math.round(n / 30) + ' meses';
export function motivo(r, t = Date.now()) {
  if (!r || !r.reps) return 'Nueva';
  const d = Math.round((new Date(diaDe(t) + 'T12:00') - new Date(diaDe(Date.parse(r.last_seen_at)) + 'T12:00')) / DIA), h = d < 1 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + d + ' días';
  return r.last_grade === 1 ? 'La fallaste ' + h : vence(r) ? 'Toca repasar: vista ' + h : 'Refuerzo: vista ' + h;
}
