// Miniexplicación de un fallo: por qué, en dos líneas, y tres ejercicios de lo mismo.
import { S } from './almacen.js';
import { D, ids, ficha, baraja } from './datos.js';
import { clasifica, errores } from './errores.js';
import { TIEMPOS, frase, valeTiempo } from './tiempos.js';
import { limpio, difer } from './texto.js';
const deRegla = (r, menos) => baraja(ids.r(r.id).filter(i => i !== menos)).slice(0, 3).map(id => ({ id, o: { sinref: true } })), con = (id, ...m) => m.map(x => ({ id, o: { sinref: true, prod: true, ...(x && { modo: x }) } }));
// Verbos irregulares por parecido, para aprenderlos en familia.
const uno = s => s.split('/')[0], FAM = [
  [(b, p, q) => b === p && p === q, 'No cambia nunca: las tres formas son iguales.'], [(b, p, q) => /ught$/.test(p) && p === q, 'Es de los que acaban en -ought o -aught, igual en pasado y participio.'],
  [(b, p, q) => /i/.test(b) && p === b.replace('i', 'a') && q === b.replace('i', 'u'), 'Cambia la vocal: i, a, u.'], [(b, p, q) => b === q, 'El participio vuelve a la forma base.'],
  [(b, p, q) => p === q, 'Pasado y participio son iguales: solo hay que aprender una forma.'], [(b, p, q) => /n$|ne$/.test(q), 'El participio acaba en -n y no es igual que el pasado.'], [() => true, 'Va por libre: apréndelo como una canción, las tres formas seguidas.']];
const familia = v => FAM.findIndex(([f]) => f(v.b, uno(v.pas), uno(v.par)));
// Regla que encaja con lo que se cambió, no con cualquier palabra de la frase.
export function reglaDe(tipo, mal, bien) { const p = difer(bien, mal).partes, q = k => p.filter(x => x[1] === k).map(x => limpio(x[0])).join(' '), s = q('del') + '>' + q('ins') + '#' + limpio(bien); return D.reglas.find(r => r.tipo.includes(tipo) && r.busca.test(s)); }
export function explica(e, res) {
  const { k, id } = e;
  if (k === 'd') return null;
  if (k === 'x') return { ej: baraja(ids.x().filter(i => i !== id && (ficha(i).q.T === e.q.T))).slice(0, 2).concat(id).map(i => ({ id: i, o: { sinref: true, modo: i === id ? 'hueco' : 'elige' } })) };
  if (k === 'r') return { ej: deRegla(e.R, id) };
  if (k === 'i') { const f = familia(e.v), otros = baraja(D.irrL.filter(b => b !== e.v.b && familia(D.irr[b]) === f)).slice(0, 3); return { p: FAM[f][1], x: otros[0] && 'Otro igual: ' + [D.irr[otros[0]].b, D.irr[otros[0]].pas, D.irr[otros[0]].par].join(', '), ej: otros.map(b => ({ id: 'i:' + b, o: { sinref: true } })) }; }
  if (k === 'p') return { ej: con(id, S.pref.sonido && 'par', S.pref.sonido && 'par', S.pref.sonido && 'par') };
  if (k === 'v') { const q = res.t && e.resp === 'en' && e.modo !== 'verdad' && D.pal.get(e.mc ? res.t : res.t.trim().toLowerCase()); return { p: q?.es && q.w !== e.p.w ? `Has puesto «${q.w}», que es «${q.es.split(',')[0]}». «${e.es.split(',')[0]}» es «${e.en}».` : '', ej: con(id, /^[a-z]{3,11}$/i.test(e.p.w) ? 'letras' : 'eligeES', 'traduce', 'escribe') }; }
  if (k === 'j') return { ej: con(id, 'eligeES', e.j.tipo === 'corto' ? 'entera' : 'hueco', 'elige') };
  const mal = res.t || e.mal || '', r = mal && !e.mc && reglaDe(clasifica(e, res.t), k === 'w' ? e.w.fm : mal, e.en);
  if (k === 't') { const o = res.t && !e.mc && TIEMPOS.find(T => T.id !== e.T.id && valeTiempo(res.t, frase(T, e.f, e.per, e.v, false).en + '', e.T)); if (o) return { t: 'Eso es ' + o.n.toLowerCase(), p: `Lo que has escrito significa «${frase(o, e.f, e.per, e.v, false).es}»`, ej: con(id, 'ordena', 'elige', 'escribe') }; }
  if (k === 't') return { ...(r && { t: r.t, p: r.p, x: r.ej, xes: r.ejes }), ej: con(id, 'ordena', e.f === 'afi' ? 'elige' : 'cambia', 'escribe') };
  if (r) return { t: r.t, p: r.p, x: r.ej, xes: r.ejes, ej: deRegla(r) };
  return k === 'f' ? { ej: con(id, 'ordena', 'hueco', 'escribe') } : null;
}
// Lo que se repite en tus errores, agrupado por la regla que hay detrás.
export function patrones() {
  const M = new Map(), pon = (k, o, n) => { const x = M.get(k); x ? x.n += n : M.set(k, { ...o, n }); }, deT = T => ({ t: T.n, p: T.ojo, ids: [...baraja(ids.x().filter(i => ficha(i).q.T === T.id)), ...ids.t(T.id)] });
  for (const a of errores().pend) {
    const f = ficha(a.card_id), n = a.veces || 1; if (f.k === 'r') pon(f.R.id, { t: f.R.t, p: f.R.p, ids: ids.r(f.R.id) }, n);
    else if (f.k === 't') pon('t' + f.T.id, deT(f.T), n); else if (f.k === 'x') { const T = TIEMPOS.find(t => t.id === f.q.T); pon('t' + T.id, deT(T), n); }
    else if (f.k === 'i') { const x = familia(f.v); pon('i' + x, { t: 'Irregulares como ' + f.v.b, p: FAM[x][1], ids: ids.i().filter(i => familia(D.irr[i.slice(2)]) === x) }, n); }
    else if (f.k === 'w' || f.k === 'f') { const r = (f.w?.fm || a.user_input) && reglaDe(a.tipo, f.w?.fm || a.user_input, f.w?.fb || a.expected || f.t); if (r) pon(r.id, { t: r.t, p: r.p, ids: ids.r(r.id) }, n); }
  }
  return [...M.values()].sort((a, b) => b.n - a.n);
}
// Prueba hecha con tus fallos: los mismos, para comprobar que ya no caes, y frases nuevas de la misma regla, para no aprenderlos de memoria.
export function prueba(n = 10) {
  const pend = errores().pend.map(a => a.card_id), P = patrones().slice(0, 3), nue = [...new Set(P.flatMap(p => baraja(p.ids.filter(i => !pend.includes(i))).slice(0, 2)))], mios = pend.slice(0, Math.max(n - nue.length, Math.ceil(n / 2)));
  return baraja([...mios.map(id => ({ id, o: { prod: true } })), ...nue.map(id => ({ id, o: { prod: true, elige: true } }))].slice(0, n));
}
