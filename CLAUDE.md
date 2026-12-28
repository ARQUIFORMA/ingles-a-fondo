# Inglés a fondo
App estática sin compilación (Preact + htm en `js/lib.js`). GitHub Pages sirve `main`. Interfaz en español; el usuario usa iPhone con iOS anterior a 26.
**No leas `data/dic.tsv` ni `js/lib.js` enteros** (grandes): usa `grep '^palabra' data/dic.tsv`.

| Archivo | Qué hay |
|---|---|
| js/app.js | arranque, rutas `#hash`, barra inferior |
| js/almacen.js | StorageAdapter `A`, estado `S`, tablas, CSV/JSON. Único que toca localStorage |
| js/datos.js | carga `data/`, ids de tarjeta (`v: t: i: f: p:`), sesiones, buscador |
| js/srs.js | repetición espaciada |
| js/tiempos.js | 14 tiempos × 3 formas × 6 personas × 28 verbos, EN y ES |
| js/texto.js | corregir respuestas, plurales, comparativos, -ing/-ed |
| js/voz.js | voz y micrófono, con alternativa visual |
| js/ui.js | desplegable, hoja, iconos |
| js/practica.js | la sesión de tarjetas |
| js/pantallas.js · diccionario.js · progreso.js | pantallas |
| css/app.css | todo el estilo; colores en `:root` |

Datos: `temas.txt` (vocabulario con emoji: `en=es=emoji`), `mas.txt` (correcciones `en=es`), `frases.tsv`, `irregulares.txt`, `pares.txt`. `dic.tsv` se genera con `tools/dic.py`; la última columna `1` marca traducción automática.
Probar: `python3 -m http.server` (los módulos no cargan con file://). Las imágenes son emoji: no añadas fotos. No subas progreso ni datos personales: el repo es público.
