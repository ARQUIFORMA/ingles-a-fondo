// Botón de hablar: enseña lo que va oyendo, explica por qué falla y ofrece dictar con el teclado, que funciona aunque el navegador no reconozca la voz.
import { html, useState, useEffect, useRef, Ico } from './ui.js';
import { oir, callar, hayOido, esIOS, enPantalla } from './voz.js';
import { quiere, junto, cierra, choca } from './graba.js';
import { S } from './almacen.js';
const QUE = {
  'service-not-allowed': () => esIOS ? 'El iPhone no deja reconocer la voz aquí. Activa Ajustes > General > Teclado > Activar Dictado' + (enPantalla() ? ' y abre la app en Safari, no desde el icono de inicio.' : ' y prueba otra vez. Si usas otro navegador, ábrela en Safari.') : 'Este navegador no deja reconocer la voz. Prueba con Chrome.',
  'not-allowed': () => esIOS ? 'El micrófono está bloqueado para esta web. En Safari, abre el menú de la página en la barra de direcciones > Ajustes del sitio web > Micrófono: Permitir. Revisa también Ajustes > Privacidad y seguridad > Reconocimiento de voz.' : 'El micrófono está bloqueado para esta web. Toca el icono junto a la dirección y permite el micrófono.',
  'audio-capture': () => 'No llega sonido del micrófono. Cierra llamadas u otras apps que lo usen y prueba otra vez.', network: () => 'El reconocimiento de voz necesita conexión y no ha respondido. Prueba otra vez.', 'no-speech': () => 'No se oyó nada. Espera a ver «Te escucho» y habla cerca del móvil.', mudo: () => 'El micrófono no ha respondido. Prueba otra vez o dicta con el teclado.'
};
export function Micro({ listo, txt = 'Hablar', fin = 'He terminado', largo, solo, mini, principal = true, dice, medida, toca }) {
  const [on, setOn] = useState(false), [m, setM] = useState(''), [mal, setMal] = useState(hayOido ? '' : 'nada'), [t, setT] = useState(''), [ab, setAb] = useState(!hayOido || !!S.sinMicro), para = useRef(), n = useRef(0), vivo = useRef(true); useEffect(() => () => { vivo.current = false; para.current?.(true); }, []);
  const da = L => { setOn(false); setM(''); setMal(''); listo(L); };
  // t = lo que se va a decir: la grabación queda en <MiVoz t=…/>.
  const lanza = g => { let t0 = 0, t1 = 0, n0 = 0; // sin grabación, el ritmo se estima con lo que tarda en ir apareciendo el texto
    para.current = oir(L => { const n = L[0].split(/\s+/).length, apr = t1 - t0 > 900 && n - n0 > 2 ? { dura: (t1 - t0) / 1000 * n / (n - n0) } : null; (g ? cierra(g, dice ?? L[0], L[0]) : Promise.resolve()).then(m => medida?.(m?.dura ? m : apr)); da(L); }, async c => {
    if (g && await choca(g, c)) { if (!vivo.current) return; setOn(false); setM(''); return setMal('separa'); }
    setOn(false); setM(''); setMal(c); if (c !== 'no-speech' || ++n.current > 1) setAb(true); }, { largo, oyendo: x => { if (x) { const n = x.split(/\s+/).length; if (!t0) { t0 = Date.now(); n0 = n; } t1 = Date.now(); } setM(x ? '«' + x + '»' : 'Te escucho…'); } }); const p = para.current; para.current = c => { if (c) g?.suelta(); p(c); }; };
  const va = async () => {
    if (on) { setM('Un momento…'); return para.current(); } toca?.(); callar(); setMal(''); setOn(true); setM('Preparando el micrófono…'); if (!quiere()) return lanza(null);
    let dejado = false; para.current = c => { dejado = true; if (!c) { setOn(false); setM(''); } }; const g = await junto(); if (dejado) return g?.suelta(); lanza(g);
  };
  return html`${hayOido && html`<button type="button" class=${mini ? 'voz' + (on ? ' on' : '') : (principal ? 'negro' : 'blanco') + ' micro' + (on ? ' on' : '')} onClick=${va}><${Ico} n="mic"/>${on ? fin : txt}</button>`}${m && html`<p role="status" class="gris entero">${m}</p>`}
    ${mal === 'separa' ? html`<p role="alert" class="aviso entero">Este aparato no deja reconocer y grabar a la vez. Dilo otra vez para comprobarlo; después podrás grabarte aparte.</p>` : mal && html`<p role="alert" class="aviso entero">${mal === 'nada' ? 'Este navegador no reconoce la voz.' : (QUE[mal] || QUE.mudo)()}${mal !== 'nada' && mal !== 'no-speech' && html` <small>Código: ${mal}</small>`}</p>`}
    ${ab && !solo && html`<form class="campos entero dictar" onSubmit=${e => { e.preventDefault(); if (t.trim()) { da([t.trim()]); setT(''); } }}><label for="dict">Dictar con el teclado</label><textarea id="dict" rows="2" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value=${t} onInput=${e => setT(e.target.value)}></textarea><p class="gris">Toca el campo, pon el teclado en inglés y pulsa su micrófono${esIOS ? '. Para añadirlo: Ajustes > General > Teclado > Teclados' : ''}.</p><button class="blanco" disabled=${!t.trim()}>Comprobar lo dictado</button></form>`}`;
}
