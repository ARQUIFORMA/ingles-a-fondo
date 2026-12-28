// Reportar errores: el usuario cuenta qué falla y se añade dónde estaba. Va a la pestaña Reportes de la hoja; si no se puede enviar, queda en cola.
import { html, useState, Hoja, Seg, Cab, Ico, avisar } from './ui.js';
import { V } from './version.js';
import { adulto } from './almacen.js';
import { reporta, hayNube, cuenta, enCola } from './nube.js';
const JS = []; addEventListener('error', e => { JS.push(String(e.message).slice(0, 120)); JS.splice(0, JS.length - 3); }); addEventListener('unhandledrejection', e => { JS.push(String(e.reason?.message || e.reason).slice(0, 120)); JS.splice(0, JS.length - 3); });
const TIPOS = [['contenido', 'Contenido'], ['pantalla', 'No se ve bien'], ['voz', 'Voz o micro'], ['otro', 'Otro']];
function Formulario({ que, hecho }) {
  const [tipo, setTipo] = useState(que ? 'contenido' : 'otro'), [t, setT] = useState(''), [mal, setMal] = useState(''), [esp, setEsp] = useState(false), h = document.documentElement;
  const va = async e => {
    e.preventDefault(); if (esp) return; if (t.trim().length < 5) return setMal('Cuenta en una frase qué ha pasado.'); setEsp(true);
    const ok = await reporta({ tipo, texto: t.trim().slice(0, 1000), pantalla: location.hash.slice(1) || 'inicio', detalle: [que, JS.length && 'Avisos: ' + JS.join(' | ')].filter(Boolean).join('. ').slice(0, 1000), dispositivo: `${adulto() ? 'adultos' : 'niños'}, ${h.dataset.theme === 'dark' ? 'oscuro' : 'claro'}, ${innerWidth}x${innerHeight}, v${V}, ${navigator.userAgent}`.slice(0, 300) });
    setEsp(false); setT(''); avisar(ok ? 'Reporte enviado. Gracias.' : 'Guardado en este dispositivo. Se enviará solo en cuanto se pueda.'); hecho?.();
  };
  return html`<form class="campos reporte" onSubmit=${va}><${Seg} etiqueta="Qué falla" ops=${TIPOS} valor=${tipo} cambia=${setTipo}/><label for="rep">Qué ha pasado</label><textarea id="rep" rows="4" maxlength="1000" value=${t} onInput=${e => { setT(e.target.value); setMal(''); }}></textarea>${mal && html`<p class="fallo" role="alert">${mal}</p>`}
    <button class="negro" disabled=${esp}>${esp ? 'Enviando…' : 'Enviar reporte'}</button><p class="gris">${que ? 'Se añade el ejercicio y tu respuesta. ' : ''}También se envían la pantalla, el tipo de móvil o navegador y tu usuario. No escribas contraseñas.</p>${hayNube() && !cuenta() && html`<p class="aviso">Estás sin cuenta: el reporte se enviará cuando entres.</p>`}</form>`;
}
export function Reportar() { const n = enCola(); return html`<${Cab} t="Reportar un error" sub="Cuéntalo con tus palabras. Lo lee quien administra la app." atras="ajustes"/><${Formulario}/>${n > 0 && html`<p class="gris">${n === 1 ? 'Hay 1 reporte' : `Hay ${n} reportes`} por enviar. Se ${n === 1 ? 'enviará' : 'enviarán'} solo${n === 1 ? '' : 's'}.</p>`}`; }
// Botón pequeño para poner junto a un ejercicio.
export function BotonReporte({ que }) { const [ab, setAb] = useState(false); return html`<button type="button" class="plano reportar" onClick=${() => setAb(true)}><${Ico} n="bandera"/>Reportar un error</button><${Hoja} abierta=${ab} cerrar=${() => setAb(false)} titulo="Reportar un error">${ab && html`<${Formulario} que=${que} hecho=${() => setAb(false)}/>`}<//>`; }
