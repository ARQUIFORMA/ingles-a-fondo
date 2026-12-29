// Corrige textos: reglas propias para hispanohablantes + LanguageTool (gratis, en línea).
import { DE, voz as local } from './idioma.js';
import { D } from './datos.js';
import { ed, ese, formas, limpio } from './texto.js';
const NUM = '\\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|twenty-\\w+|thirty-\\w+|many|several|a few';
const May = s => s[0].toUpperCase() + s.slice(1), como = (o, s) => /^[A-Z]/.test(o) ? May(s) : s;
const ser = (suj, v) => v === 'had' ? (/^(i|he|she|it)$/i.test(suj) || !/^(you|we|they)$/i.test(suj) ? 'was' : 'were') : /^i$/i.test(suj) ? 'am' : v === 'has' ? 'is' : 'are';
let base, par;
function mapas() { if (base) return; base = {}; par = {}; for (const v of Object.values(D.irr)) { v.pas.split('/').forEach(p => { if (p !== v.b) base[p] = v.b; }); v.par.split('/').forEach(p => { par[p] = v.pas.split('/')[0]; }); } }
const infin = w => { mapas(); const x = w.toLowerCase(); if (base[x]) return base[x]; if (!/ed$/.test(x)) return null; return [x.slice(0, -1), x.slice(0, -2), x.slice(0, -3), x.slice(0, -3) + 'y'].find(b => D.pal.get(b)?.cat?.includes('v') && ed(b) === x) || null; };
const pasado = p => { mapas(); return par[p.toLowerCase()] || (/ed$/.test(p) ? p : null); };
const R = [
  [`\\b(\\w+) (has|have|had) (${NUM}) years( old)?\\b(?! of| in| to| left| ago| exp|')`, (m, s, v, n) => `${s} ${ser(s, v.toLowerCase())} ${n} years old`, 'trampa', 'La edad va con «be»: I am 25 years old. «Have» es un calco de «tengo».'],
  ['\\b(am|is|are|was|were|\'m|\'s|\'re) agree\\b', () => 'agree', 'trampa', '«Agree» ya es el verbo «estar de acuerdo»: I agree, sin «am».', 1],
  ['\\b(people|children|men|women) (is|was|has|does|likes|wants|needs|thinks|says|goes)\\b', (m, s, v) => s + ' ' + ({ is: 'are', was: 'were', has: 'have', does: 'do', goes: 'go' }[v] || v.slice(0, -1)), 'tercera', '«People» es plural en inglés: people are, people like.'],
  ['\\b(he|she|it) (have|do|go|don\'t|haven\'t)\\b', (m, s, v) => s + ' ' + { have: 'has', do: 'does', go: 'goes', "don't": "doesn't", "haven't": "hasn't" }[v.toLowerCase()], 'tercera', 'Con he, she, it cambia la forma: has, does, goes.', 2],
  ['\\binterested (on|for|about)\\b', 'interested in', 'prep', 'Se dice «interested in».'],
  ['\\b(listen|listens|listened|listening) (?=(music|songs|podcasts|the|my|a|this|that|her|him|them|you|me|us|people)\\b)', (m, v) => v + ' to ', 'prep', '«Listen» necesita «to» cuando dices qué escuchas.'],
  ['\\b(do|does|did|doing|make|makes|made|making) (a|the) (birthday )?party\\b', (m, v, a, c) => ({ do: 'have', does: 'has', did: 'had', doing: 'having', make: 'have', makes: 'has', made: 'had', making: 'having' }[v.toLowerCase()]) + ` ${a} ${c || ''}party`, 'trampa', 'Una fiesta se «tiene»: have a party (o throw a party).'],
  ['\\b(do|does|did|doing|make|makes|made|making) (a |an |some |the )?(photos?|pictures?)\\b', (m, v, a, c) => ({ do: 'take', does: 'takes', did: 'took', doing: 'taking', make: 'take', makes: 'takes', made: 'took', making: 'taking' }[v.toLowerCase()]) + ' ' + (a || '') + c, 'trampa', 'Las fotos se «toman»: take a photo.'],
  ['\\b(do|does|did|doing) (a |an |some |many |the )?mistakes?\\b', (m, v) => m.replace(v, { do: 'make', does: 'makes', did: 'made', doing: 'making' }[v.toLowerCase()]), 'trampa', 'Los errores se «fabrican»: make a mistake.'],
  ['\\b(make|makes|made|making) (my |the |his |her |your )?(homework|sport|sports|exercise|housework)\\b', (m, v) => m.replace(v, { make: 'do', makes: 'does', made: 'did', making: 'doing' }[v.toLowerCase()]), 'trampa', 'Deberes, deporte y tareas van con «do».'],
  ['\\b(lose|loses|lost|losing) (the|my|a|his|her) (bus|train|flight|plane)\\b', (m, v, a, b) => ({ lose: 'miss', loses: 'misses', lost: 'missed', losing: 'missing' }[v.toLowerCase()]) + ` ${a} ${b}`, 'trampa', '«Perder» un transporte es «miss». «Lose» es perder un objeto.'],
  ['\\b(have|has|had) (hunger|hungry|thirst|thirsty|sleepy|afraid|fear|reason)\\b(?! of a| to be)', (m, v, w, o, t) => { const s = (/(\w+)\s*$/.exec(t.slice(0, o)) || [])[1] || 'they'; return ser(s, v.toLowerCase()) + ' ' + ({ hunger: 'hungry', thirst: 'thirsty', fear: 'afraid', reason: 'right' }[w] || w); }, 'trampa', 'Hambre, sed, sueño, miedo o razón van con «be»: I am hungry, you are right.'],
  ['(^|[.!?]\\s+|\\bbecause |\\bbut |\\band )(is|was) (raining|snowing|very|a|an|not|important|difficult|easy|necessary|possible|the|hot|cold|true|good|bad|late|early|my)\\b(?![^.!?\\n]*\\?)', (m, a, v, w) => a + (/^\s*$|[.!?]/.test(a) ? 'It ' : 'it ') + v.toLowerCase() + ' ' + w, 'orden', 'En inglés el sujeto no se omite: It is raining.'],
  ['\\b(have|has|\'ve) (\\w+) (?=[^.!?\\n]*\\b(yesterday|last (?:night|week|month|year|summer|weekend)|ago|in (?:19|20)\\d\\d)\\b)', (m, v, p) => pasado(p) && !/^(been|to)$/.test(p) ? (v[0] === "'" ? ' ' : '') + pasado(p) + ' ' : m, 'tiempo', 'Con un momento terminado (yesterday, last week, ago) va el pasado simple.'],
  ['\\b(yesterday|last (?:night|week|month|year|summer|weekend)),? (\\w+) (have|has) (\\w+)\\b', (m, y, s, v, p) => pasado(p) ? m.replace(v + ' ' + p, pasado(p)) : m, 'tiempo', 'Con un momento terminado (yesterday, last week) va el pasado simple.'],
  ['\\b(didn\'t|doesn\'t|don\'t|did not|does not|do not) (\\w+)\\b', (m, a, v) => { const b = infin(v); return b ? a + ' ' + b : m; }, 'tiempo', 'Tras do, does o did el verbo va en forma base: I didn’t go.'],
  ['\\bdid (I|you|he|she|it|we|they) (\\w+)\\b', (m, s, v) => { const b = infin(v); return b ? `did ${s} ${b}` : m; }, 'tiempo', 'El pasado ya lo marca «did»: Did you go?'],
  ['\\b(like|likes|liked|love|loves|loved|enjoy|enjoys|enjoyed) (very much|a lot) ((?:the |my |your |his |her |this )?\\w+)\\b', (m, v, q, o) => `${v} ${o} ${q}`, 'orden', 'El objeto va pegado al verbo: I like pizza very much.'],
  ['\\b(speak|speaks|spoke) (very |quite )?(well|perfectly) (English|Spanish|French|German|Italian)\\b', (m, v, q, a, i) => `${v} ${i} ${q || ''}${a}`, 'orden', 'Verbo + idioma + cómo: She speaks English very well.', 0, 1],
  ['\\b(an?) (car|house|shirt|dress|door|bag|hat|table|chair|cat|dog|t-shirt|jacket|bike|flower|book|wall|box) (red|blue|green|yellow|black|white|brown|orange|pink|purple|grey|gray|big|small|new|old|beautiful)\\b', (m, a, n, c) => (/^[aeiou]/.test(c) ? 'an ' : 'a ') + c + ' ' + n, 'orden', 'El adjetivo va antes del nombre: a red car.'],
  ['\\b(explain|explains|explained|suggest|suggested|describe|described) (me|him|her|us|them)\\b(?= (?:the|a|an|my|his|how|what|why|that|this))', (m, v, p) => `${v} to ${p}`, 'prep', '«Explain» necesita «to»: explain it to me.'],
  ['\\b(say|says|said) (me|him|her|us|them)\\b', (m, v, p) => ({ say: 'tell', says: 'tells', said: 'told' }[v.toLowerCase()]) + ' ' + p, 'vocab', 'Con persona detrás se usa «tell»: he told me.'],
  ['\\b(depend|depends|depended|depending) (of|from)\\b', '$1 on', 'prep', 'Se dice «depend on».'],
  ['\\b(consist|consists|consisted) in\\b', '$1 of', 'prep', 'Se dice «consist of».'],
  ['\\b(think|thinks|thought|thinking) in (?!english|spanish)', '$1 about ', 'prep', 'Pensar en algo es «think about».'],
  ['\\b(dream|dreams|dreamed|dreamt) with\\b', '$1 about', 'prep', 'Soñar con algo es «dream about».'],
  ['\\b(married|engaged) with\\b', '$1 to', 'prep', 'Se dice «married to».'],
  ['\\b(arrive|arrives|arrived|arriving) to home\\b', '$1 home', 'prep', 'Con «home» no hace falta preposición.'],
  ['\\b(arrive|arrives|arrived|arriving) to\\b', '$1 at', 'prep', 'Arrive at (sitio) o arrive in (ciudad, país), nunca «to».'],
  ['\\b(good|bad) in (?=(\\w+ing|math|maths|sports?|english|languages)\\b)', '$1 at ', 'prep', 'Ser bueno en algo es «good at».'],
  ['\\b(discuss|discusses|discussed|discussing) about\\b', '$1', 'prep', '«Discuss» va sin «about».'],
  ['\\bdifferent (of|than)\\b', 'different from', 'prep', 'Se dice «different from».'],
  ['\\bin (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?\\b', (m, d) => m.replace(/^in/i, x => como(x, 'on')), 'prep', 'Los días llevan «on».'],
  ['\\bat the (morning|afternoon|evening)\\b', 'in the $1', 'prep', 'In the morning, pero at night.'],
  ['\\b(with|for|from|about|at|to|of|like|without) (he|she|they|we|I)(?=[.,!?;]|\\s*$|\\s(?:and|in|on|at|to|because|when|yesterday|today|tomorrow|every)\\b)', (m, p, w) => p + ' ' + { he: 'him', she: 'her', they: 'them', we: 'us', i: 'me' }[w.toLowerCase()], 'otro', 'Tras una preposición cambia el pronombre: with him, for her, to them.'],
  ['\\bin this moment\\b', 'at the moment', 'prep', '«En este momento» es «at the moment» o «right now».'],
  ['\\b(go|goes|went|going|come|came|get|got) to (the )?home\\b', '$1 home', 'prep', '«Go home» va sin «to».'],
  ['\\b(go|goes|went|going) to the (work|bed)\\b', '$1 to $2', 'articulo', 'Go to work, go to bed: sin «the».'],
  ['\\b(go|goes|went|going) to (shopping|swimming|running|fishing|dancing)\\b', '$1 $2', 'prep', 'Go + -ing va sin «to»: go shopping.'],
  ['\\ball the (days|weeks|years|mornings|nights)\\b', (m, d) => 'every ' + d.slice(0, -1), 'trampa', '«Todos los días» es «every day».'],
  ['\\b(informations|advices|furnitures|homeworks|knowledges|equipments|luggages|feedbacks)\\b', (m, w) => w.slice(0, -1), 'vocab', 'Es incontable: no tiene plural.'],
  ['\\ban? (information|advice|furniture|homework|luggage|news)\\b', 'some $1', 'articulo', 'Es incontable: some advice, a piece of advice.'],
  ['\\b(childs|mans|womans|peoples|foots|tooths|mouses|childrens)\\b', (m, w) => ({ childs: 'children', mans: 'men', womans: 'women', peoples: 'people', foots: 'feet', tooths: 'teeth', mouses: 'mice', childrens: 'children' }[w.toLowerCase()]), 'orto', 'Es un plural irregular.'],
  ['\\b(different|important|beautiful|interesting|difficult|big|small|new|good|expensive)s\\b', '$1', 'orto', 'El adjetivo no tiene plural: different things.'],
  ['\\bfor (?:to )?(learn|improve|buy|see|get|make|go|eat|find|speak|know|have|be|do|become|pay|visit)\\b', 'to $1', 'prep', '«Para» + verbo es solo «to»: to learn.'],
  ['\\bfor to (\\w+)\\b', 'to $1', 'prep', '«Para» + verbo es solo «to».'],
  ['\\b(can|could|must|should|will|would|might|may) to (?=[a-z])', '$1 ', 'tiempo', 'Tras can, must o should el verbo va sin «to».'],
  ['\\b(want|wants|wanted|would like|\'d like) that (I|you|he|she|we|they) (\\w+)', (m, v, s, w) => `${v} ${{ I: 'me', you: 'you', he: 'him', she: 'her', we: 'us', they: 'them' }[s]} to ${infin(w) || w}`, 'trampa', '«Quiero que vengas» es «I want you to come».'],
  ['\\bmore (better|worse|cheaper|bigger|easier|faster|older|younger|taller|smaller|happier|harder|stronger|nicer)\\b', '$1', 'otro', 'El comparativo ya lleva -er: sobra «more».'],
  ['\\bmore (big|cheap|easy|fast|old|young|tall|small|happy|hard|strong|nice|good|bad|long|short|high|low|rich|poor|hot|cold)\\b', (m, a) => formas(a, 'a', {})[0][1], 'otro', 'Los adjetivos cortos llevan -er: cheaper, easier.'],
  ['\\bI (?:am )?born\\b', 'I was born', 'tiempo', 'Nacer va en pasiva y pasado: I was born.'],
  [`\\bsince ((?:${NUM}) (?:years|months|weeks|days|hours|minutes))\\b(?! ago)`, 'for $1', 'prep', '«For» para la duración, «since» para el punto de inicio.'],
  ['\\bthere (is|was) (two|three|four|five|many|several|some \\w+s|a lot of \\w+s|lots of \\w+s)\\b(?!s)', (m, v, q) => `there ${v === 'is' ? 'are' : 'were'} ${q}`, 'tiempo', 'Con plural: there are.'],
  ['\\bmuch (people|friends|things|cars|books|times|problems|children|houses|places|countries|hours|days)\\b', 'many $1', 'vocab', '«Much» para incontables; «many» para lo que se cuenta.'],
  ['\\b(the last|the past) (night|week|month|year)\\b(?= *[.,!?]|$)', 'last $2', 'articulo', 'Last week, sin «the».'],
  ['\\bmolest(s|ed|ing)?\\b', (m, s) => ({ s: 'bothers', ed: 'bothered', ing: 'bothering' }[s] || 'bother'), 'trampa', 'Falso amigo muy delicado: «molest» es abusar. Molestar es «bother».'],
  ['\\b(assist|assisted|assists) to\\b', (m, v) => ({ assist: 'attend', assisted: 'attended', assists: 'attends' }[v.toLowerCase()]), 'trampa', 'Falso amigo: «assist» es ayudar. Asistir es «attend».'],
  ['\\bi\\b(?=[ \'])', 'I', 'orto', '«I» va siempre en mayúscula.', 0, 1],
  ['\\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|english|spanish|french|german|italian|spain|london|madrid)\\b', (m, w) => May(w), 'orto', 'Días, meses, idiomas y países van en mayúscula.', 0, 1],
  ['\\ba (?=(?!uni|use|usu|euro|one\\b|once\\b|u\\b)[aeiou]\\w)', 'an ', 'articulo', '«An» delante de sonido vocálico.', 0, 1],
  ['\\ban (?=(?!hour|honest|honou?r|heir)[bcdfghjklmnpqrstvwyz][a-z])', 'a ', 'articulo', '«A» delante de sonido consonántico.', 0, 1]
].map(([r, s, t, p, x, cs]) => [new RegExp(r, cs ? 'g' : 'gi'), s, t, p, x]);
const AVISOS = [[/\bactually\b/i, '«Actually» significa «en realidad». Si querías decir «actualmente», es «currently» o «now».'], [/\bsympathetic\b/i, '«Sympathetic» es comprensivo. Simpático es «nice» o «friendly».'], [/\bsensible\b/i, '«Sensible» es sensato. Sensible es «sensitive».'], [/\beventually\b/i, '«Eventually» es «al final», no «eventualmente».'], [/\bconstipated\b/i, '«Constipated» es estreñido. Resfriado: «I have a cold».'], [/\bembarrassed\b/i, '«Embarrassed» es avergonzado. Embarazada es «pregnant».'], [/\bpretend\b/i, '«Pretend» es fingir. Pretender hacer algo es «intend» o «try».']];
const AUX = /\b(does|did|will|can|could|would|should|may|might|must|let|make|made|help|do|to|didn't|doesn't|don't|won't|can't|couldn't|wouldn't|shouldn't|and|see|saw|hear|heard|watch|watched|if|suggest|suggested) $/i;
export function propias(t) {
  const E = [];
  for (const [r, s, tipo, p, x] of R) for (const m of t.matchAll(r)) {
    if (x === 2 && AUX.test(t.slice(0, m.index))) continue; const args = [...m, m.index, t]; let b = typeof s === 'function' ? s(...args) : m[0].replace(new RegExp(r.source, r.flags.replace('g', '')), s);
    if (typeof s === 'string' && b === m[0]) b = s.replace(/\$(\d)/g, (_, i) => m[i] ?? ''); b = como(m[0], b.replace(/  +/g, ' ')); let o = m.index, a = m[0];
    if (x === 1 && t[o - 1] && a[0] === "'") { } if (b === a) continue;
    while (a[0] === b[0] && /[^\s]\s/.test(a) && b.includes(' ') && a.split(' ')[0] === b.split(' ')[0]) { const n = a.indexOf(' ') + 1; o += n; a = a.slice(n); b = b.slice(n); }
    while (a.includes(' ') && b.includes(' ') && a.split(' ').pop() === b.split(' ').pop()) { a = a.slice(0, a.lastIndexOf(' ')); b = b.slice(0, b.lastIndexOf(' ')); }
    E.push({ o, l: a.length, m: a, b, t: tipo, p });
  }
  return limpia(E);
}
const limpia = E => { const o = []; for (const e of E.sort((a, b) => a.o - b.o || b.l - a.l)) if (!o.length || e.o >= o[o.length - 1].o + Math.max(1, o[o.length - 1].l)) o.push(e); return o; };
const LT = [[/HE_VERB_AGR|NON3PRS|THIRD_PERSON|AGREEMENT|PEOPLE_/, 'tercera', 'El verbo no concuerda con el sujeto.'], [/TENSE|DID_|AUXILIARY|BASE_FORM|PAST|PERFECT|HAVE_PART|BEEN|_VB|TO_BEFORE|INFINITIVE|GERUND/, 'tiempo', 'La forma del verbo no encaja aquí.'], [/SINCE|DEPEND|PREP|_TO$|IN_|ON_|_ON|AT_|_OF|_WITH|MARRY/, 'prep', 'Ahí va otra preposición.'], [/^A_|^AN_|EN_A_VS|THE_|_THE|ARTICLE|DT_|_DT/, 'articulo', 'Revisa el artículo (a, an, the o ninguno).'], [/ORDER/, 'orden', 'El orden de las palabras es otro.'], [/FALSE_FRIEND/, 'trampa', 'Cuidado: es un falso amigo.'], [/COMMA|PUNCT|WHITESPACE|APOS/, 'orto', 'Detalle de puntuación.'], [/UPPERCASE|LOWERCASE/, 'orto', 'Revisa la mayúscula.'], [/MORFOLOGIK|SPELL/, 'orto', 'Esa palabra no existe así: revisa la ortografía.'], [/OBJECTIVE_CASE|PRONOUN/, 'otro', 'Ahí va otra forma del pronombre: me, him, her, us, them.']];
export async function corregir(txt, linea, uk, quita = () => false) {
  const mias = propias(txt); let otras = [], fuente = 'propias';
  if (linea) try {
    const c = new AbortController(), z = setTimeout(() => c.abort(), 12000), r = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', signal: c.signal, body: new URLSearchParams({ text: txt, language: local(uk ? 'UK' : 'US'), motherTongue: DE.cod, level: 'picky' }) }); clearTimeout(z);
    if (!r.ok) throw Error(r.status); fuente = 'todo';
    otras = (await r.json()).matches.filter(m => m.replacements.length && !/COMMA_COMPOUND|DASH|QUOT|REPETITION|STYLE|PLAIN_ENGLISH|WORDINESS/.test(m.rule.id + m.rule.category.id)).map(m => { const de = txt.substr(m.offset, m.length), a = m.replacements[0].value, [, t, p] = de.replace(/[^\w']/g, '') === a.replace(/[^\w']/g, '') ? [0, 'orto', 'Es la puntuación o el espacio.'] : LT.find(x => x[0].test(m.rule.id)) || [0, 'otro', 'Hay una forma más correcta.']; return { o: m.offset, l: m.length, m: de, b: a, t, p: de !== a && de.toLowerCase() === a.toLowerCase() ? 'Es cosa de mayúsculas: los nombres propios y el inicio de frase la llevan.' : p, en: m.message, alt: m.replacements.slice(1, 4).map(x => x.value) }; });
  } catch (e) { fuente = 'fallo'; }
  const E = limpia([...mias, ...otras.filter(o => !mias.some(m => o.o < m.o + Math.max(1, m.l) && m.o < o.o + Math.max(1, o.l)))]).filter(e => !quita(e));
  const aplica = L => [...L].reverse().reduce((s, e) => s.slice(0, e.o) + e.b + s.slice(e.o + e.l), txt), bien = aplica(E);
  // Para volver a practicar cada error: la frase con solo ese fallo y la frase correcta.
  E.forEach(e => {
    let a = e.o; while (a > 0 && !/[.!?\n]/.test(txt[a - 1])) a--; let z = e.o + e.l; while (z < txt.length && !/[.!?\n]/.test(txt[z])) z++; if (/[.!?]/.test(txt[z] || '')) z++;
    const d = E.filter(x => x.o >= a && x.o + x.l <= z), f = L => [...L].reverse().reduce((s, x) => s.slice(0, x.o - a) + x.b + s.slice(x.o - a + x.l), txt.slice(a, z)).trim(); e.fm = f(d.filter(x => x !== e)); e.fb = f(d); if (limpio(e.fm) === limpio(e.fb)) e.fm = ''; // mayúsculas y puntuación no se pueden repasar escribiendo
  });
  return { E, bien, fuente, avisos: AVISOS.filter(([r]) => r.test(txt)).map(x => x[1]) };
}
