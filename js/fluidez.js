// Fluidez y conversación. Mide lo que se puede medir (ritmo, pausas, dudas, reacción, desarrollo…), no el acento ni la entonación.
import { html } from './ui.js';
import { S, A } from './almacen.js';
const pals = t => (String(t).toLowerCase().match(/[a-z0-9']+/g) || []);
// Tramos de voz y silencio de una grabación: d = muestras, hz = frecuencia.
export function analiza(d, hz) {
  const n = Math.round(hz * .02), E = []; for (let i = 0; i + n <= d.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += d[j] * d[j]; E.push(Math.sqrt(s / n)); }
  const o = [...E].sort((a, b) => a - b), pico = o[Math.floor(o.length * .97)] || 0, suelo = o[Math.floor(o.length * .1)] || 0; if (pico < .003) return { nivel: pico };
  const u = Math.max(pico * .1, Math.min(suelo * 2.5, pico * .35)), V = []; let a = -1, q = 0; // V: tramos con voz de al menos 60 ms; se unen los huecos de menos de 200 ms
  E.forEach((x, i) => { if (x > u) { if (a < 0) a = i; q = 0; } else if (a >= 0 && ++q > 10) { if (i - q - a >= 3) V.push([a, i - q + 1]); a = -1; q = 0; } }); if (a >= 0 && E.length - q - a >= 3) V.push([a, E.length - q]);
  if (!V.length) return { nivel: pico }; const P = V.slice(1).map((v, i) => (v[0] - V[i][1]) * .02).filter(p => p >= .5);
  return { nivel: pico, dura: (V.at(-1)[1] - V[0][0]) * .02, pausas: P.length, larga: Math.max(0, ...P), exacto: true };
}
export const dudas = t => { const W = pals(t); return W.filter((w, i) => /^(u+h*m+|u+h+|e+r+m*|h+m+)$/.test(w) || (i && w === W[i - 1] && !/^(that|had|very|really|bye|no|yes|so)$/.test(w))).length; };
// m = medida de la grabación o del reconocedor; t = lo que se ha entendido.
export function fluidez(m, t) { const n = pals(t).length; if (!m?.dura || n < 4 || m.dura < .6) return null; const ppm = Math.round(n / m.dura * 60); return ppm > 320 || ppm < 15 ? null : { ppm, pausas: m.exacto ? m.pausas : null, larga: m.larga || 0, dudas: dudas(t), n }; }
const META = [70, 85, 100, 115, 130, 140], meta = () => META[Math.min(5, Math.max(0, S.perfil.current_level_num - 1))];
// 2 = bien, 1 = en camino, 0 = a trabajar
const nota = f => { let v = f.ppm >= meta() ? 2 : f.ppm >= meta() * .75 ? 1 : 0; if (f.larga > 1.5 || (f.pausas ?? 0) > Math.max(1, f.n / 6) || f.dudas > Math.max(1, f.n / 12)) v = Math.max(0, v - 1); return v; };
const NOM = ['A trabajar', 'En camino', 'Bien'], coma = x => x.toFixed(1).replace('.', ',');
const cuenta = f => `${f.ppm} palabras por minuto${f.pausas == null ? '' : f.pausas ? `, ${f.pausas === 1 ? 'una pausa' : f.pausas + ' pausas'} (la mayor, ${coma(f.larga)} s)` : ', sin pausas largas'}${f.dudas ? `, ${f.dudas === 1 ? 'una duda o repetición' : f.dudas + ' dudas o repeticiones'}` : ''}`;
const consejo = f => f.dudas > Math.max(0, f.n / 12) ? 'Si dudas, calla un segundo en vez de repetir la palabra. O gana tiempo con «Let me think…».' : f.larga > 1.5 || f.pausas > f.n / 6 ? 'Haz las pausas entre ideas, no entre palabras. Aprende trozos enteros: «at the moment», «I’d like to».' : f.ppm < meta() ? 'Une las palabras y dila tres veces seguidas: la tercera suele salir más suelta.' : f.ppm > 190 ? 'Vas muy rápido. Con un poco más de calma se te entiende mejor.' : '';
export const Fluidez = ({ m, t }) => { const f = fluidez(m, t); if (!f) return null; const v = nota(f), c = consejo(f); return html`<div class="aspecto"><p><b>Fluidez</b> <${Puntos} v=${v}/></p><p>${cuenta(f)}.</p>${c && html`<p class="gris">${c}</p>`}</div>`; };
const Puntos = ({ v }) => html`<span class=${'puntos v' + v}><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>${NOM[v]}</span>`;
const UNE = /\b(because|but|so|although|though|however|then|when|if|while|also|actually|which|who|since|unless|that's why|for example)\b/g, TRATO = /\b(please|thank|thanks|sorry|excuse me|of course|great|sounds good|i see|really|lovely|no problem|sure|perfect|i'd like|could|would|may i|nice to|i understand|that's|good point|i'm afraid)\b|\?/g;
const media = L => L.reduce((s, x) => s + x, 0) / L.length, veces = (L, r) => L.reduce((s, t) => s + (t.toLowerCase().replace(/’/g, "'").match(r) || []).length, 0);
// R: turnos [{t, voz, limpio, m: medidas, reac}]; yo: turnos del guion con sus modelos; E: errores de gramática encontrados (null = no se pudo revisar).
export function valora(R, yo, E) {
  const L = R.filter(r => r.t), T = L.map(r => r.t), H = []; if (!L.length) return H; const W = pals(T.join(' ')).length, M = yo.map(y => y.m[0]), pone = (id, n, v, d, c) => H.push({ id, n, v, d, c: v < 2 ? c : '' });
  const li = R.filter(r => r.limpio).length / R.length; pone('sentido', 'Hacerte entender', li >= .8 ? 2 : li >= .5 ? 1 : 0, `A la primera en ${R.filter(r => r.limpio).length} de ${R.length} turnos`, 'Di primero lo esencial en una frase corta y luego añade detalles.');
  const F = L.map(r => fluidez(r.m, r.t)).filter(Boolean);
  if (F.length) { const n = F.reduce((s, f) => s + f.n, 0), P = F.filter(f => f.pausas != null), f = { n, ppm: Math.round(n / F.reduce((s, f) => s + f.n / f.ppm, 0)), pausas: P.length ? P.reduce((s, f) => s + f.pausas, 0) : null, larga: Math.max(...F.map(f => f.larga)), dudas: F.reduce((s, f) => s + f.dudas, 0) }; pone('fluidez', 'Fluidez', nota(f), cuenta(f), consejo(f)); H.at(-1).ppm = f.ppm; }
  const r = L.filter(r => r.voz && r.reac > 0 && r.reac < 60).map(r => r.reac); if (r.length > 1) { const s = media(r); pone('reaccion', 'Rapidez al contestar', s <= 4 ? 2 : s <= 9 ? 1 : 0, `Empiezas ${coma(s)} s después de que terminen, de media`, 'Arranca con una muletilla mientras piensas: «Well…», «Let me see…», «That’s a good question».'); }
  const lar = media(T.map(t => pals(t).length)), mod = media(M.map(t => pals(t).length)), u = veces(T, UNE); pone('desarrollo', 'Desarrollar la respuesta', lar >= mod * .8 && (u || mod < 7) ? 2 : lar >= mod * .5 ? 1 : 0, `${Math.round(lar)} palabras por respuesta (los ejemplos, ${Math.round(mod)})${u ? ` y ${u === 1 ? 'un conector' : u + ' conectores'}` : ', sin conectores'}`, u ? 'Da un dato más: cuándo, por qué o un ejemplo.' : 'Une dos ideas en cada respuesta con because, but o so.');
  if (E != null) { const q = E / W * 100; pone('correccion', 'Corrección', q <= 3 ? 2 : q <= 9 ? 1 : 0, E ? `${E === 1 ? 'Un fallo' : E + ' fallos'} en ${W} palabras` : `Sin fallos detectados en ${W} palabras`, 'Practica los fallos de esta conversación con el botón de arriba.'); }
  const t = veces(T, TRATO), tm = veces(M, TRATO); pone('trato', 'Trato e interés', t >= Math.max(1, tm * .7) ? 2 : t ? 1 : 0, t ? `${t === 1 ? 'Una expresión' : t + ' expresiones'} de cortesía, reacción o pregunta` : 'Ninguna expresión de cortesía, reacción o pregunta', 'Reacciona antes de contestar («Really?», «That sounds good») y devuelve la pregunta: «What about you?».');
  return H;
}
export function apunta(id, H) { const f = H.find(h => h.id === 'fluidez'); const a = S.pref.conv || []; A.savePref({ conv: [...a, { id, ts: Date.now(), p: f?.ppm || 0, v: Object.fromEntries(H.map(h => [h.id, h.v])) }].slice(-30) }); return a; }
// a = conversaciones anteriores, para comparar solo contigo.
export function Informe({ H, a = [], voz }) {
  if (!H.length) return null; const peor = H.filter(h => h.v < 2 && h.c).sort((x, y) => x.v - y.v)[0], f = H.find(h => h.id === 'fluidez'), ant = a.filter(x => x.p).at(-1);
  return html`<section class="campos"><h2>Cómo conversas</h2>${peor && html`<div class="nota"><b>Lo que más te ayudará ahora: ${peor.n.toLowerCase()}</b><p>${peor.c}</p></div>`}${H.map(h => { const x = a.filter(z => z.v[h.id] != null).at(-1)?.v[h.id]; return html`<div class="aspecto" key=${h.id}><p><b>${h.n}</b> <${Puntos} v=${h.v}/></p><p class="gris">${h.d}.${x != null && h.v > x ? ' Mejor que la última vez.' : ''}</p></div>`; })}
    ${f && ant && f.ppm > ant.p && html`<p class="bien">Has pasado de ${ant.p} a ${f.ppm} palabras por minuto.</p>`}${!f && html`<p class="gris">${voz ? 'Esta vez no se ha podido medir la fluidez.' : 'Contesta hablando para medir también la fluidez.'}</p>`}<p class="gris">Es una estimación para que veas tu avance. No valora el acento ni la entonación.</p></section>`;
}
