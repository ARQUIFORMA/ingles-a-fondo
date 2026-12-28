// Motor de tiempos verbales: genera frases EN/ES correctas para cada tiempo, forma, persona y verbo.
import { expandir, limpio, ing, ese } from './texto.js';
export const PERSONAS = [['I', 'yo', 0], ['you', 'tú', 1], ['he', 'él', 2], ['she', 'ella', 2], ['we', 'nosotros', 3], ['they', 'ellos', 4]];
export const FORMAS = { afi: 'Afirmativa', neg: 'Negativa', int: 'Pregunta' };
// base|pasado|participio|objeto|infinitivo|objeto es|emoji|irregularidades: p=presente r=pretérito f=raíz futuro g=gerundio c=participio
const L = `cook|cooked|cooked|dinner|cocinar|la cena|🍳
work|worked|worked|from home|trabajar|desde casa|💻
study|studied|studied|English|estudiar|inglés|📚
play|played|played|the guitar|tocar|la guitarra|🎸|r=toqué,tocaste,tocó,tocamos,tocaron
clean|cleaned|cleaned|the kitchen|limpiar|la cocina|🧹
paint|painted|painted|the wall|pintar|la pared|🖌️
watch|watched|watched|a series|ver|una serie|📺|p=veo,ves,ve,vemos,ven;r=vi,viste,vio,vimos,vieron;g=viendo;c=visto
help|helped|helped|a friend|ayudar|a un amigo|🤝
use|used|used|the computer|usar|el ordenador|🖥️
visit|visited|visited|the museum|visitar|el museo|🏛️
design|designed|designed|a house|diseñar|una casa|📐
repair|repaired|repaired|the car|reparar|el coche|🔧
eat|ate|eaten|lunch|comer|el almuerzo|🍽️
drink|drank|drunk|coffee|beber|café|☕
write|wrote|written|a report|escribir|un informe|✍️|c=escrito
read|read|read|a book|leer|un libro|📖|r=leí,leíste,leyó,leímos,leyeron;g=leyendo;c=leído
speak|spoke|spoken|to the boss|hablar|con el jefe|🗣️
make|made|made|a cake|hacer|una tarta|🎂|p=hago,haces,hace,hacemos,hacen;r=hice,hiciste,hizo,hicimos,hicieron;f=har;c=hecho
do|did|done|exercise|hacer|ejercicio|🏋️|p=hago,haces,hace,hacemos,hacen;r=hice,hiciste,hizo,hicimos,hicieron;f=har;c=hecho
drive|drove|driven|a van|conducir|una furgoneta|🚐|p=conduzco,conduces,conduce,conducimos,conducen;r=conduje,condujiste,condujo,condujimos,condujeron
teach|taught|taught|a class|dar|una clase|👩‍🏫|p=doy,das,da,damos,dan;r=di,diste,dio,dimos,dieron
build|built|built|a wall|construir|un muro|🧱|p=construyo,construyes,construye,construimos,construyen;r=construí,construiste,construyó,construimos,construyeron;g=construyendo;c=construido
take|took|taken|photos|hacer|fotos|📸|p=hago,haces,hace,hacemos,hacen;r=hice,hiciste,hizo,hicimos,hicieron;f=har;c=hecho
run|ran|run|in the park|correr|en el parque|🏃
swim|swam|swum|in the sea|nadar|en el mar|🏊
sell|sold|sold|clothes|vender|ropa|🏷️
sing|sang|sung|a song|cantar|una canción|🎤
wait|waited|waited|for the bus|esperar|el autobús|🚏`;
const R = { ar: [['o', 'as', 'a', 'amos', 'an'], ['é', 'aste', 'ó', 'amos', 'aron'], 'ando', 'ado'], er: [['o', 'es', 'e', 'emos', 'en'], ['í', 'iste', 'ió', 'imos', 'ieron'], 'iendo', 'ido'], ir: [['o', 'es', 'e', 'imos', 'en'], ['í', 'iste', 'ió', 'imos', 'ieron'], 'iendo', 'ido'] };
export const VERBOS = L.split('\n').map(l => {
  const [b, pas, par, o, inf, oe, em, x = ''] = l.split('|'), e = Object.fromEntries(x.split(';').filter(Boolean).map(s => s.split('=')));
  const r = inf.slice(0, -2), t = R[inf.slice(-2)];
  return { b, pas, par, o, inf, oe, em, ing: ing(b), s3: ese(b), pre: e.p ? e.p.split(',') : t[0].map(z => r + z), ret: e.r ? e.r.split(',') : t[1].map(z => r + z), fut: e.f || inf, ger: e.g || r + t[2], pp: e.c || r + t[3] };
});
const EST = ['estoy', 'estás', 'está', 'estamos', 'están'], ESTI = ['estaba', 'estabas', 'estaba', 'estábamos', 'estaban'], HE = ['he', 'has', 'ha', 'hemos', 'han'], HAB = ['había', 'habías', 'había', 'habíamos', 'habían'], VOY = ['voy', 'vas', 'va', 'vamos', 'van'], SOL = ['solía', 'solías', 'solía', 'solíamos', 'solían'], F = ['é', 'ás', 'á', 'emos', 'án'];
const be = p => p === 'I' ? 'am' : p === 'he' || p === 'she' ? 'is' : 'are', was = p => p === 'I' || p === 'he' || p === 'she' ? 'was' : 'were', has = p => p === 'he' || p === 'she' ? 'has' : 'have';
// en(p,v) = [auxiliar, resto] · linea: puntos, tramo y referencia en 0..100 (50 = ahora)
export const TIEMPOS = [
  { id: 'ps', g: 'Presente', n: 'Presente simple', i: 'Present simple', l: 'A1', t: ['every day', 'todos los días'], f: ['sujeto + verbo (+s con he/she)', 'sujeto + don’t / doesn’t + verbo', 'Do / Does + sujeto + verbo?'], uso: 'Rutinas, hechos y verdades generales.', ojo: 'Con he, she o it el verbo lleva -s; con «does» la pierde: «Does she work?».', dib: { p: [10, 24, 38, 50, 62, 76, 90] }, en: (p, v) => ['', has(p) === 'has' ? v.s3 : v.b, has(p) === 'has' ? 'does' : 'do', v.b], es: (k, v) => v.pre[k] },
  { id: 'pc', g: 'Presente', n: 'Presente continuo', i: 'Present continuous', l: 'A1', t: ['right now', 'ahora mismo'], f: ['sujeto + am / is / are + verbo-ing', 'sujeto + am / is / are + not + verbo-ing', 'Am / Is / Are + sujeto + verbo-ing?'], uso: 'Lo que pasa ahora y planes ya cerrados: «I’m meeting Ana tomorrow».', ojo: 'Know, want, like o need no suelen ir en continuo: «I want», no «I’m wanting».', dib: { s: [40, 60] }, en: (p, v) => [be(p), v.ing], es: (k, v) => EST[k] + ' ' + v.ger },
  { id: 'pp', g: 'Presente', n: 'Presente perfecto', i: 'Present perfect', l: 'B1', t: ['this week', 'esta semana'], f: ['sujeto + have / has + participio', 'sujeto + haven’t / hasn’t + participio', 'Have / Has + sujeto + participio?'], uso: 'Algo pasado que sigue conectado con el presente: experiencia, resultado o periodo sin cerrar.', ojo: 'Con una fecha terminada va pasado simple: «I saw it yesterday», nunca «I have seen it yesterday».', dib: { p: [26], s: [26, 50], tenue: 1 }, en: (p, v) => [has(p), v.par], es: (k, v) => HE[k] + ' ' + v.pp },
  { id: 'ppc', g: 'Presente', n: 'Presente perfecto continuo', i: 'Present perfect continuous', l: 'B1', t: ['all morning', 'toda la mañana'], f: ['sujeto + have / has + been + verbo-ing', 'sujeto + haven’t / hasn’t + been + verbo-ing', 'Have / Has + sujeto + been + verbo-ing?'], uso: 'Algo que empezó antes y sigue, o acaba de terminar. Destaca la duración.', ojo: '«Llevo dos años trabajando aquí» es «I’ve been working here for two years», no «I work here since two years».', dib: { s: [18, 50] }, en: (p, v) => [has(p), 'been ' + v.ing], es: (k, v) => HE[k] + ' estado ' + v.ger },
  { id: 'pas', g: 'Pasado', n: 'Pasado simple', i: 'Past simple', l: 'A2', t: ['yesterday', 'ayer'], f: ['sujeto + verbo en pasado', 'sujeto + didn’t + verbo', 'Did + sujeto + verbo?'], uso: 'Acciones terminadas en un momento cerrado.', ojo: 'Con «did» el verbo vuelve a su forma base: «Did you go?», no «Did you went?».', dib: { p: [26] }, en: (p, v) => ['', v.pas, 'did', v.b], es: (k, v) => v.ret[k] },
  { id: 'pac', g: 'Pasado', n: 'Pasado continuo', i: 'Past continuous', l: 'A2', t: ['at nine last night', 'anoche a las nueve'], f: ['sujeto + was / were + verbo-ing', 'sujeto + wasn’t / weren’t + verbo-ing', 'Was / Were + sujeto + verbo-ing?'], uso: 'Algo en marcha en un momento del pasado; suele ser el fondo de otra acción.', ojo: 'Para hábitos del pasado («de niño jugaba») usa «used to» o pasado simple, no el continuo.', dib: { s: [14, 38], r: 26 }, en: (p, v) => [was(p), v.ing], es: (k, v) => ESTI[k] + ' ' + v.ger },
  { id: 'us', g: 'Pasado', n: 'Used to (solía)', i: 'Used to', l: 'B1', t: ['back then', 'en aquella época'], f: ['sujeto + used to + verbo', 'sujeto + didn’t use to + verbo', 'Did + sujeto + use to + verbo?'], uso: 'Hábitos o estados del pasado que ya no son así.', ojo: 'Con «did» se escribe «use to», sin d. Y no lo mezcles con «be used to» (estar acostumbrado).', dib: { p: [8, 16, 24, 32] }, en: (p, v) => ['', 'used to ' + v.b, 'did', 'use to ' + v.b], es: (k, v) => SOL[k] + ' ' + v.inf },
  { id: 'pap', g: 'Pasado', n: 'Pasado perfecto', i: 'Past perfect', l: 'B2', t: ['before that', 'antes de eso'], f: ['sujeto + had + participio', 'sujeto + hadn’t + participio', 'Had + sujeto + participio?'], uso: 'El pasado del pasado: lo que ocurrió antes de otro momento pasado.', ojo: 'Si el orden ya queda claro con «after» o «before», basta el pasado simple.', dib: { p: [14], r: 32 }, en: (p, v) => ['had', v.par], es: (k, v) => HAB[k] + ' ' + v.pp },
  { id: 'papc', g: 'Pasado', n: 'Pasado perfecto continuo', i: 'Past perfect continuous', l: 'B2', t: ['for hours before that', 'durante horas antes de eso'], f: ['sujeto + had been + verbo-ing', 'sujeto + hadn’t been + verbo-ing', 'Had + sujeto + been + verbo-ing?'], uso: 'Cuánto tiempo llevaba pasando algo antes de otro momento pasado.', ojo: 'Equivale a «llevaba horas esperando»: «I had been waiting for hours».', dib: { s: [8, 32], r: 32 }, en: (p, v) => ['had', 'been ' + v.ing], es: (k, v) => HAB[k] + ' estado ' + v.ger },
  { id: 'fw', g: 'Futuro', n: 'Futuro con will', i: 'Future simple', l: 'A2', t: ['tomorrow', 'mañana'], f: ['sujeto + will + verbo', 'sujeto + won’t + verbo', 'Will + sujeto + verbo?'], uso: 'Decisiones del momento, promesas y predicciones.', ojo: 'Tras «when» o «if» no va will: «When I arrive, I’ll call you».', dib: { p: [76] }, en: (p, v) => ['will', v.b], es: (k, v) => v.fut + F[k] },
  { id: 'fg', g: 'Futuro', n: 'Futuro con going to', i: 'Be going to', l: 'A2', t: ['tonight', 'esta noche'], f: ['sujeto + am / is / are + going to + verbo', 'sujeto + am / is / are + not + going to + verbo', 'Am / Is / Are + sujeto + going to + verbo?'], uso: 'Planes ya pensados y predicciones con pruebas a la vista.', ojo: 'Es «voy a…», pero nunca sin «be»: «I’m going to eat», no «I go to eat».', dib: { p: [70], flecha: 1 }, en: (p, v) => [be(p), 'going to ' + v.b], es: (k, v) => VOY[k] + ' a ' + v.inf },
  { id: 'fc', g: 'Futuro', n: 'Futuro continuo', i: 'Future continuous', l: 'B2', t: ['this time tomorrow', 'mañana a esta hora'], f: ['sujeto + will be + verbo-ing', 'sujeto + won’t be + verbo-ing', 'Will + sujeto + be + verbo-ing?'], uso: 'Algo que estará en marcha en un momento futuro.', ojo: 'También suena más cortés que will al preguntar planes: «Will you be joining us?».', dib: { s: [64, 88], r: 76 }, en: (p, v) => ['will', 'be ' + v.ing], es: (k, v) => 'estar' + F[k] + ' ' + v.ger },
  { id: 'fp', g: 'Futuro', n: 'Futuro perfecto', i: 'Future perfect', l: 'B2', t: ['by Friday', 'para el viernes'], f: ['sujeto + will have + participio', 'sujeto + won’t have + participio', 'Will + sujeto + have + participio?'], uso: 'Lo que ya estará terminado antes de un momento futuro.', ojo: '«Para el viernes» es «by Friday»; «until Friday» significa «hasta el viernes».', dib: { p: [70], r: 84 }, en: (p, v) => ['will', 'have ' + v.par], es: (k, v) => 'habr' + F[k] + ' ' + v.pp },
  { id: 'fpc', g: 'Futuro', n: 'Futuro perfecto continuo', i: 'Future perfect continuous', l: 'C1', t: ['for two hours by then', 'durante dos horas para entonces'], f: ['sujeto + will have been + verbo-ing', 'sujeto + won’t have been + verbo-ing', 'Will + sujeto + have been + verbo-ing?'], uso: 'Cuánto tiempo llevará pasando algo al llegar un momento futuro.', ojo: 'Es poco frecuente al hablar. Reconócelo; no hace falta forzarlo.', dib: { s: [58, 84], r: 84 }, en: (p, v) => ['will', 'have been ' + v.ing], es: (k, v) => 'habr' + F[k] + ' estado ' + v.ger }
];
export const tiempo = id => TIEMPOS.find(t => t.id === id);
const May = s => s[0].toUpperCase() + s.slice(1);
export function frase(T, forma, per, v, marca = true) {
  const [pe, ps, k] = per, [aux, resto, axn, base] = T.en(pe, v), a = axn || aux, r = axn ? base : resto, fin = ' ' + v.o + (marca ? ' ' + T.t[0] : '');
  const en = forma === 'afi' ? May(pe) + (aux ? ' ' + aux : '') + ' ' + resto + fin + '.' : forma === 'neg' ? May(pe) + ' ' + a + ' not ' + r + fin + '.' : May(a) + ' ' + pe + ' ' + r + fin + '?';
  const ve = T.es(k, v), fe = ' ' + v.oe + (marca ? ' ' + T.t[1] : '');
  const es = forma === 'int' ? '¿' + May(ps) + ' ' + ve + fe + '?' : May(ps) + (forma === 'neg' ? ' no ' : ' ') + ve + fe + '.';
  return { en: natural(en), es };
}
const NEG = { do: "don't", does: "doesn't", did: "didn't", have: "haven't", has: "hasn't", had: "hadn't", will: "won't", is: "isn't", are: "aren't", was: "wasn't", were: "weren't" };
const natural = s => s.replace(/\b(do|does|did|have|has|had|will|is|are|was|were) not\b/, (_, a) => NEG[a]).replace(/\bam not\b/, 'am not');
const CON = { am: "'m", is: "'s", are: "'re", have: "'ve", has: "'s", had: "'d", will: "'ll" };
// Acepta contracciones y el marcador de tiempo al principio, al final o ausente.
export function valeTiempo(txt, modelo, T) {
  const m = expandir(T.t[0]), q = s => (' ' + s + ' ').replace(' ' + m + ' ', ' ').trim();
  const c = modelo.replace(/^(I|You|He|She|We|They) (am|is|are|have|has|had|will)\b/, (_, s, a) => s + CON[a]);
  const n = modelo.replace(/^(I|You|He|She|We|They) (isn't|aren't|haven't|hasn't|hadn't|won't)\b/, (_, s, a) => s + CON[Object.keys(NEG).find(k => NEG[k] === a)] + ' not');
  const e = q(expandir(txt)); if (!e) return false;
  return e === q(expandir(modelo)) || q(limpio(txt)) === q(limpio(c)) || q(limpio(txt)) === q(limpio(n)) || e === q(expandir(n));
}
