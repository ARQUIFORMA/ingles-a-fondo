# Inglés a fondo

App personal para aprender inglés desde el español, de A1 a C2: https://arquiforma.github.io/ingles-a-fondo/

Vocabulario con tarjetas visuales, 14 tiempos verbales en afirmativa, negativa y pregunta, verbos irregulares, frases y trampas, escucha, diccionario de más de 6.000 palabras y listas propias. Además: feed «Para ti», tarjetas a medida en las dos direcciones, textos corregidos, pronunciación, inglés de la calle, prueba de nivel, errores ordenados y varios usuarios. Repetición espaciada, sin servidor: el progreso se guarda solo en tu dispositivo (Ajustes, Copia de seguridad).

## Compartirla
Envía https://arquiforma.github.io/ingles-a-fondo/#nuevo: quien lo abra crea su usuario en su propio dispositivo. Los progresos no se mezclan ni se ven entre personas.

## Llevar los datos a Google Sheets
1. Ajustes, Tablas para Google Sheets: exporta los CSV.
2. En Sheets, importa cada CSV en una pestaña (Archivo, Importar).
3. Para volver, descarga la pestaña como CSV e impórtala en Ajustes.

## Llevarla a otro sitio
Es una web estática: no necesita compilación, servidor propio ni claves.
1. Descarga el repositorio (Code, Download ZIP) o clónalo. Incluye código, diccionario, ejercicios y fotos.
2. Copia la carpeta en cualquier alojamiento de archivos estáticos con HTTPS (Netlify, Cloudflare Pages, Vercel, tu hosting). Las rutas son relativas: vale también en una subcarpeta. En tu ordenador: `python3 -m http.server` y abre `http://localhost:8000`.
3. El progreso vive en el navegador y va ligado a la dirección de la web. Antes de mudarte: Ajustes, Exportar todo. En la nueva dirección: Importar JSON. Repite con cada usuario.

| Servicio externo | Para qué | Si falla |
|---|---|---|
| Alojamiento (hoy GitHub Pages) | servir los archivos | tras la primera visita abre sin conexión con lo ya cargado |
| LanguageTool, API pública | corregir textos | siguen las reglas propias de `js/corrector.js`. Es software libre: puedes alojarlo y cambiar la URL en ese archivo |
| MyMemory, API pública | traducir al español lo que escribes, si el navegador no trae traductor propio | se ve la explicación del tiempo verbal y el significado palabra a palabra. Tiene cupo diario gratuito; se puede desactivar |
| Voz y reconocimiento del navegador | escuchar y hablar | se ven las palabras a ritmo de voz; se puede autoevaluar |

## Añadir una base de datos
Todo el guardado pasa por `js/almacen.js` (funciones `lee` y `pon`); ninguna pantalla toca el almacenamiento. Plan recomendado: mantener la copia local para que siga funcionando sin conexión y sincronizar por detrás.
- Tablas, una por entrada de `COLS`, más una columna `user_id`: `ReviewState` (clave `card_id`), `AttemptLog` (`attempt_id`), `SkillJournal` (`entry_id`), `Lists` (`list_id`), `TextLog` (`text_id`), `Units` (`card_id`) y el perfil.
- Hará falta inicio de sesión real y permisos por usuario en el servidor. El usuario actual es un perfil local; su clave es opcional, solo separa perfiles en un mismo dispositivo y no cifra los datos.
- Los CSV exportados tienen esas mismas columnas: sirven para la carga inicial.

## Créditos
- Niveles: CEFR-J Wordlist 1.5 (Yukio Tono, TUFS) y Octanove C1/C2 (CC BY-SA 4.0). `data/dic.tsv` se comparte con esa misma licencia.
- Traducciones automáticas: Open Multilingual Wordnet / Multilingual Central Repository (CC BY 3.0) y Princeton WordNet.
- Pronunciación: CMU Pronouncing Dictionary.
- Corrección de textos: [LanguageTool](https://languagetool.org) (el texto se envía a su API solo al pulsar Corregir; se puede desactivar) más reglas propias.
- Fotos: Open Images, licencia CC BY 2.0, recortadas; autores en `data/creditos.tsv`.
- Código de terceros: Preact (MIT) y htm (Apache-2.0).
