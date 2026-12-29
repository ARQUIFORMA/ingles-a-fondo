# Inglés a fondo
App estática sin compilación (Preact + htm en `js/lib.js`). GitHub Pages sirve `main`. Interfaz en español; el usuario usa iPhone con iOS anterior a 26.
**No leas `data/dic.tsv` ni `js/lib.js` enteros** (grandes): usa `grep '^palabra' data/dic.tsv`.

| Archivo | Qué hay |
|---|---|
| js/app.js | arranque, rutas `#hash`, barra inferior |
| js/almacen.js | StorageAdapter `A`, estado `S`, tablas, CSV/JSON. Único que toca localStorage. Varios usuarios: clave `ingles.v2.<uid>.<k>`; `yo` va sin prefijo. Clave opcional: huella PBKDF2 en `clave`, separa perfiles, no cifra. `#nuevo` = enlace para amigos |
| js/datos.js | carga `data/`, ids de tarjeta (`v: t: i: f: p: j: w: d: r: x: l:`), sesiones, buscador |
| js/idioma.js | pareja de idiomas (`AP` se aprende, `DE` del usuario): voz, datos, enunciados. Plan para más cursos en IDIOMAS.md |
| js/srs.js | repetición espaciada |
| js/tiempos.js | 14 tiempos × 3 formas × 6 personas × 28 verbos, EN y ES |
| js/texto.js | corregir respuestas, plurales, comparativos, -ing/-ed |
| js/voz.js | voz y micrófono, con alternativa visual |
| js/ui.js | desplegable, hoja, iconos |
| js/practica.js | `ejercicio(id,{modo})`, `Tarjeta`, corrección, sesión |
| js/plan.js | plan del día (repaso, nuevo, conversación) y metas |
| js/charlas.js | conversaciones guiadas; se aceptan por ideas clave (`faltan` en texto.js) |
| js/reglas.js | porqué de un fallo, 3 ejercicios de refuerzo, `patrones()` y `prueba()` hechas con los errores |
| js/matiz.js · traduce.js | traduce lo que escribe el usuario, detecta su tiempo verbal y ofrece los demás |
| js/avance.js | aprendidas por fecha (`avance()`), hitos, pantalla de evolución, invitar |
| js/sorpresa.js | reto del día (8 formatos en rotación), serie por episodios, colección de curiosidades |
| js/leer.js · oido.js | lector en voz alta y biblioteca · comparar lo oído con el modelo (`compara`), consejos por fallo, enlaces |
| js/micro.js | botón de hablar: estados, explicación de cada fallo, dictado con el teclado |
| js/graba.js | graba mientras se habla (memoria), `MiVoz`, guardadas en IndexedDB `ingles-voz`. Si el aparato no puede reconocer y grabar a la vez, `separa(true)` y se graba aparte |
| js/fluidez.js | ritmo, pausas y dudas de una grabación; `valora()` puntúa los aspectos de una conversación, `Informe` |
| js/frase.js | `Frase` (cada palabra se toca), `Una`, `PorPartes` (entrenar del final al principio, uniones de sonidos) |
| js/camino.js | un tiempo verbal cada vez: pregunta, mismo verbo, frase propia y cuatro días (`S.pref.fijar['z:ps']`) |
| js/domina.js | fijar una palabra: ronda de pasos y repasos a 1, 3 y 7 días (`S.pref.fijar`) |
| js/deletreo.js | abecedario, deletrear, grupos de letras |
| js/reporte.js | reportar errores → pestaña Reportes; en cola si no se puede enviar |
| js/nube.js · cuenta.js | cuentas y sincronización (`config.json` → `google/Codigo.gs`) · sus pantallas. Sin URL la app va en local. `sucio` = falta subir |
| js/feed.js | «Para ti»: tira infinita, parejas, historias |
| js/juegos.js | tarjetas a medida, contrarreloj, historias, calle, pantalla Errores |
| js/errores.js | clasifica fallos y los agrupa |
| js/crear.js · corrector.js | escribir y hablar; reglas propias + LanguageTool |
| js/nivel.js | entrada, usuarios, usuarios de prueba, prueba de nivel |
| js/pantallas.js · diccionario.js · progreso.js | pantallas |
| css/app.css | estilo base = aspecto infantil (colores, emojis) |
| css/adulto.css | aspecto por defecto, sobrio; clase `adulto` en `<html>`, `S.pref.modo`. En JS: `adulto()` y `emo()`. No metas emojis ni tono infantil en este |

Datos: `temas.txt` (vocabulario con emoji: `en=es=emoji`), `mas.txt` (correcciones `en=es`), `frases.tsv`, `irregulares.txt` (`base|pasado|participio|es|es pasado|es participio`), `pares.txt`. `dic.tsv` se genera con `tools/dic.py`; la última columna `1` marca traducción automática.
Probar: `python3 -m http.server` (los módulos no cargan con file://). Otros datos: `charlas.txt` (`<` la otra persona, `>` tu turno: qué decir | modelos | pista | ideas clave), `reglas.txt` (`#id|nivel|tipo|título|regla|ejemplo|regex`; ejercicios `[hueco]` o `mal>bien`), `elige.txt` (elegir tiempo; añade solo al final, el id es la posición), `prueba.txt` (la 1.ª opción es la correcta), `calle.txt`, `historias.txt`, `serie.txt` (mismo formato), `datos.txt` (curiosidades; añade al final). Fotos: `img/<palabra>.webp` (256 px, unos 5 KB), autores en `creditos.tsv`, palabras sin foto en `sinfoto.txt`; si falta, sale el emoji. No subas progreso ni datos personales: el repo es público.
`lecturas.txt`: 1ª línea glosario `%palabra=es;…`; `#id|nivel|tema|título|título es|emoji|origen`; `##Capítulo=es` (libros); una frase `en=es` por línea, sin otro `=` y de 17 palabras como mucho. Si cambias `google/Codigo.gs`, el usuario tiene que volver a pegarlo y publicar versión nueva.
Hablar y oír se pueden saltar (`salta` en `Tarjeta`, no puntúa) o pausar una hora (`S.pref.pausa`); usa `puedeOir()` y `puedeEscuchar()` para proponer ejercicios.
Al hablar, texto y micrófono van juntos en `.fijo` (pegado arriba, micrófono y siguiente en `.junto`) y los fallos debajo, de uno en uno (`Foco`).
Claro/oscuro: `tema()` en index.html pone `data-theme`; se elige con `A.ponTema`. Prueba siempre los dos modos en los dos aspectos.
**Al publicar cualquier cambio sube `V` en `js/version.js`** (fecha.n): es lo que hace salir el botón «Actualizar» a todos.
`ipa.txt`: `forma=ipa` de palabras que no son entrada del diccionario (de CMUdict). `charlas.txt` empieza con `%pista=es;…`: traduce toda pista nueva ahí. La traducción en ejercicios va en `Trad`, cerrada por defecto (`S.pref.verTrad`, `ve()` en ui.js); vale para toda la app: ninguna frase enseña su traducción sin pedirla. Los irregulares nuevos van por peldaños en la misma sesión (`ESC` y `peldano()` en practica.js: conoce, participio, letras, tres); solo `tres` guarda repaso.
