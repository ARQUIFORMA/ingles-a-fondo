// Pareja de idiomas del curso: ap = el que se aprende, de = el del usuario. Todo lo que depende del idioma se pide aquí.
// Hoy solo hay un curso. Pasos para añadir otro, en IDIOMAS.md.
export const CURSOS = {
  'en-es': {
    datos: 'data/',
    ap: { cod: 'en', nombre: 'inglés', acentos: { US: ['en-US', 'Americano'], UK: ['en-GB', 'Británico'] } },
    de: { cod: 'es', nombre: 'español' }
  }
};
export const CURSO = CURSOS['en-es'];
export const AP = CURSO.ap, DE = CURSO.de, May = t => t[0].toUpperCase() + t.slice(1);
export const voz = acento => (AP.acentos[acento] || Object.values(AP.acentos)[0])[0];
