# Añadir idiomas

Preparado: `js/idioma.js` decide qué idioma se aprende (`AP`) y cuál habla el usuario (`DE`). De ahí salen la voz, el reconocimiento, el corrector, el traductor, la carpeta de datos y los enunciados («Escríbelo en…»). La traducción está oculta por defecto (`S.pref.verTrad`): en pantallas nuevas usa siempre `Trad` o `ve()`, nunca la pongas suelta.

Para un curso nuevo, por ejemplo `es-en` (aprender español sabiendo inglés):

1. Entrada en `CURSOS` y un selector que guarde cuál está activo y recargue la página.
2. Contenido en `data/es-en/` con los mismos archivos y formatos. Las frases `en=es` de lecturas, historias y conversaciones sirven al revés; `dic.tsv`, `ipa.txt`, `irregulares.txt`, `reglas.txt`, `pares.txt` y `frases.tsv` (trampas) hay que hacerlos para ese idioma.
3. Reglas propias de cada lengua, hoy solo del inglés: `tiempos.js`, `texto.js` (formas), `corrector.js`, `reglas.js`, `oido.js`, `matiz.js`, `deletreo.js`, `union()` en `frase.js` y las muletillas de `fluidez.js`.
4. Textos de la interfaz, hoy escritos en español dentro de cada pantalla: pasarlos a un diccionario por idioma.
5. Atributos `lang="en"` y `lang="es"` de las plantillas: `lang=${AP.cod}` y `lang=${DE.cod}`.
6. Progreso separado por curso: clave propia en `K()` de `almacen.js` y campo `curso` en el envío de `nube.js` y en `google/Codigo.gs`. Sin esto se mezclarían los dos progresos.
