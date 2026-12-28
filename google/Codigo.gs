/**
 * Servidor de «Inglés a fondo» sobre Google Sheets.
 * Pégalo en Extensiones > Apps Script de una hoja nueva y publícalo como aplicación web (guía en google/LEEME.md).
 * Crea solo las pestañas Usuarios, Datos y Sesiones. No compartas la hoja: contiene los correos de quien se registre.
 */
var MAX_USUARIOS = 100, MAX_DATOS = 3000000, TROZO = 45000, DIAS_SESION = 180;
var HOJAS = {
  Usuarios: ['id', 'usuario', 'correo', 'sal', 'huella', 'alta', 'ultimo_guardado', 'nivel', 'puntos', 'dias_practicados', 'aprendidas', 'version'],
  Datos: ['id', 'partes', 'parte_1'],
  Sesiones: ['huella', 'id', 'caduca'],
  Reportes: ['fecha', 'usuario', 'tipo', 'texto', 'pantalla', 'detalle', 'dispositivo', 'estado', 'ref']
};

function doGet() { return salida({ ok: true, servicio: 'ingles-a-fondo' }); }
function doPost(e) {
  try {
    if (!e || !e.postData || e.postData.contents.length > MAX_DATOS + 5000) return salida({ error: 'grande' });
    var d = JSON.parse(e.postData.contents), f = Object.prototype.hasOwnProperty.call(ACCIONES, d.a) ? ACCIONES[d.a] : null;
    if (!f) return salida({ error: 'accion' });
    var candado = LockService.getScriptLock(); candado.waitLock(20000);
    try { var r = f(d); SpreadsheetApp.flush(); return salida(r); } finally { candado.releaseLock(); }
  } catch (x) { if (!x.codigo) console.error(x); return salida({ error: x.codigo || 'interno' }); }
}
function salida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function falla(codigo) { var e = new Error(codigo); e.codigo = codigo; throw e; }

// ---- Hojas ----
function hoja(n) {
  var libro = SpreadsheetApp.getActiveSpreadsheet(), h = libro.getSheetByName(n);
  if (!h) { h = libro.insertSheet(n); h.getRange(1, 1, h.getMaxRows(), h.getMaxColumns()).setNumberFormat('@'); h.getRange(1, 1, 1, HOJAS[n].length).setValues([HOJAS[n]]); h.setFrozenRows(1); }
  return h;
}
function filas(n) { var h = hoja(n), u = h.getLastRow(); return u < 2 ? [] : h.getRange(2, 1, u - 1, HOJAS[n].length).getValues().map(function (f, i) { return { fila: i + 2, v: f.map(String) }; }); }
function anade(n, v) { var h = hoja(n), f = h.getLastRow() + 1; if (f > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), 50); h.getRange(f, 1, 1, v.length).setNumberFormat('@').setValues([v.map(String)]); }
function usuarioPor(x) { x = String(x || '').trim().toLowerCase(); if (!x) return null; return filas('Usuarios').filter(function (f) { return f.v[1].toLowerCase() === x || f.v[2] === x; })[0] || null; }

function usuarioId(id) { return filas('Usuarios').filter(function (f) { return f.v[0] === id; })[0] || null; }

// ---- Claves ----
function hex(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function secreto() { var p = PropertiesService.getScriptProperties(), s = p.getProperty('secreto'); if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('secreto', s); } return s; }
// La app ya envía la contraseña transformada (PBKDF2); aquí se mezcla con una sal por usuario y un secreto que no está en la hoja.
function huella(clave, sal) { var s = secreto(), h = sal + ':' + clave; for (var i = 0; i < 50; i++) h = hex(Utilities.computeHmacSha256Signature(h, s)); return h; }
function claveValida(c) { if (!/^[0-9a-f]{64}$/.test(String(c || ''))) falla('clave'); return c; }
function sesion(id) {
  var h = hoja('Sesiones'), ahora = Date.now(); filas('Sesiones').reverse().forEach(function (f) { if (Number(f.v[2]) < ahora) h.deleteRow(f.fila); });
  var t = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); anade('Sesiones', [hex(Utilities.computeHmacSha256Signature(t, secreto())), id, ahora + DIAS_SESION * 864e5]); return t;
}
function quien(d) {
  var k = hex(Utilities.computeHmacSha256Signature(String(d.token || ''), secreto())), s = filas('Sesiones').filter(function (f) { return f.v[0] === k && Number(f.v[2]) > Date.now(); })[0], u = s && usuarioId(s.v[1]);
  if (!u) falla('sesion'); u.sesion = s.fila; return u;
}
function cierraSesiones(id) { var h = hoja('Sesiones'); filas('Sesiones').reverse().forEach(function (f) { if (f.v[1] === id) h.deleteRow(f.fila); }); }
// Freno a quien prueba contraseñas o códigos sin parar.
function cuenta(k, max, seg) { var c = CacheService.getScriptCache(), n = Number(c.get(k) || 0) + 1; if (n > max) falla('bloqueo'); c.put(k, String(n), seg); }
function comprueba(u, clave) { cuenta('f:' + u.v[0], 8, 900); if (huella(claveValida(clave), u.v[3]) !== u.v[4]) falla('credenciales'); CacheService.getScriptCache().remove('f:' + u.v[0]); }

// ---- Datos ----
function leeDatos(id) { var f = filas('Datos').filter(function (x) { return x.v[0] === id; })[0]; if (!f || !Number(f.v[1])) return ''; return hoja('Datos').getRange(f.fila, 3, 1, Number(f.v[1])).getValues()[0].map(function (x) { return String(x).slice(1); }).join(''); }
function escribeDatos(id, t) {
  var h = hoja('Datos'), f = filas('Datos').filter(function (x) { return x.v[0] === id; })[0], p = []; for (var i = 0; i < t.length; i += TROZO) p.push('~' + t.slice(i, i + TROZO)); // «~» evita que se lea como fórmula
  var n = p.length; if (h.getMaxColumns() < n + 2) h.insertColumnsAfter(h.getMaxColumns(), n + 2 - h.getMaxColumns());
  if (!f) { anade('Datos', [id, 0, '']); f = filas('Datos').filter(function (x) { return x.v[0] === id; })[0]; }
  var ancho = Math.max(n, Number(f.v[1])); while (p.length < ancho) p.push('');
  h.getRange(f.fila, 2, 1, ancho + 1).setNumberFormat('@').setValues([[String(n)].concat(p)]);
}
function cuerpo(u, conDatos) { return { ok: true, id: u.v[0], usuario: u.v[1], correo: u.v[2], version: Number(u.v[11]) || 0, datos: conDatos ? leeDatos(u.v[0]) : undefined }; }

var ACCIONES = {
  registro: function (d) {
    var usuario = String(d.usuario || '').trim(), correo = String(d.correo || '').trim().toLowerCase();
    if (!/^[A-Za-zÀ-ÿ0-9_.]{3,20}$/.test(usuario)) falla('usuario'); if (correo.length > 120 || !/^[^\s@=+,;"']+(\+[^\s@=+,;"']+)?@[^\s@]+\.[^\s@]{2,}$/.test(correo)) falla('correo'); claveValida(d.clave);
    cuenta('altas', 20, 3600); var L = filas('Usuarios'); if (L.length >= MAX_USUARIOS) falla('lleno');
    if (L.some(function (f) { return f.v[1].toLowerCase() === usuario.toLowerCase(); })) falla('usuario_existe'); if (L.some(function (f) { return f.v[2] === correo; })) falla('correo_existe');
    var id = 'c' + Utilities.getUuid().replace(/-/g, '').slice(0, 12), sal = Utilities.getUuid();
    anade('Usuarios', [id, usuario, correo, sal, huella(d.clave, sal), new Date().toISOString(), '', '', 0, 0, 0, 0]);
    var r = cuerpo(usuarioId(id)); r.token = sesion(id); return r;
  },
  entrar: function (d) { var u = usuarioPor(d.quien); if (!u) { claveValida(d.clave); falla('credenciales'); } comprueba(u, d.clave); var r = cuerpo(u, true); r.token = sesion(u.v[0]); return r; },
  cargar: function (d) { var u = quien(d), v = Number(u.v[11]) || 0; return cuerpo(u, v !== Number(d.version)); },
  guardar: function (d) {
    var u = quien(d), v = Number(u.v[11]) || 0; if (v !== Number(d.version)) return { conflicto: true, version: v, datos: leeDatos(u.v[0]) };
    var t = String(d.datos || ''); if (!t || t.length > MAX_DATOS) falla('grande'); escribeDatos(u.v[0], t);
    var r = d.resumen || {}, n = function (x) { return String(Math.max(0, Math.round(Number(x) || 0))); }, nivel = /^(A1|A2|B1|B2|C1|C2)$/.test(r.nivel) ? r.nivel : '';
    hoja('Usuarios').getRange(u.fila, 7, 1, 6).setValues([[new Date().toISOString(), nivel, n(r.puntos), n(r.dias), n(r.aprendidas), String(v + 1)]]); return { ok: true, version: v + 1 };
  },
  salir: function (d) { var u = quien(d); hoja('Sesiones').deleteRow(u.sesion); return { ok: true }; },
  cambiar: function (d) { var u = quien(d); comprueba(u, d.clave); pon_clave(u, d.nueva); cierraSesiones(u.v[0]); return { ok: true, token: sesion(u.v[0]) }; },
  olvido: function (d) {
    var u = usuarioPor(d.quien); if (!u) return { ok: true }; cuenta('m:' + u.v[0], 3, 3600); cuenta('correos', 40, 21600);
    var cod = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 10), 16) % 1000000); while (cod.length < 6) cod = '0' + cod;
    CacheService.getScriptCache().put('cod:' + u.v[0], huella(cod, u.v[0]), 900);
    MailApp.sendEmail(u.v[2], 'Tu código de Inglés a fondo', 'Hola, ' + u.v[1] + ':\n\nTu código para poner una contraseña nueva es ' + cod + '. Caduca en 15 minutos.\n\nSi no lo has pedido, ignora este correo.'); return { ok: true };
  },
  restablecer: function (d) {
    var u = usuarioPor(d.quien); if (!u) falla('codigo'); cuenta('r:' + u.v[0], 6, 900); var c = CacheService.getScriptCache(), h = c.get('cod:' + u.v[0]);
    if (!h || h !== huella(String(d.codigo || ''), u.v[0])) falla('codigo'); pon_clave(u, d.nueva); c.removeAll(['cod:' + u.v[0], 'f:' + u.v[0], 'r:' + u.v[0]]); cierraSesiones(u.v[0]); var r = cuerpo(u, true); r.token = sesion(u.v[0]); return r;
  },
  // Errores que cuentan los usuarios. La columna «estado» es para ti: escribe ahí «Hecho» cuando lo resuelvas.
  reporte: function (d) {
    var u = quien(d); cuenta('rep:' + u.v[0], 20, 3600); var ref = String(d.id || '').slice(0, 30), L = filas('Reportes');
    if (ref && L.some(function (f) { return f.v[8] === ref; })) return { ok: true }; if (L.length >= 2000) falla('lleno'); if (!String(d.texto || '').trim()) falla('vacio');
    var t = function (x, n) { x = String(x || '').slice(0, n); return /^[=+\-@]/.test(x) ? ' ' + x : x; }; // que la hoja no lo lea como fórmula
    anade('Reportes', [new Date().toISOString(), u.v[1], t(d.tipo, 20), t(d.texto, 1000), t(d.pantalla, 80), t(d.detalle, 1000), t(d.dispositivo, 300), 'Pendiente', ref]); return { ok: true };
  },
  borrar: function (d) {
    var u = quien(d), id = u.v[0]; comprueba(u, d.clave); cierraSesiones(id); var f = filas('Datos').filter(function (x) { return x.v[0] === id; })[0]; if (f) hoja('Datos').deleteRow(f.fila); hoja('Usuarios').deleteRow(u.fila); return { ok: true };
  }
};
function pon_clave(u, nueva) { claveValida(nueva); var sal = Utilities.getUuid(); hoja('Usuarios').getRange(u.fila, 4, 1, 2).setValues([[sal, huella(nueva, sal)]]); }
// Ejecútala una vez desde el editor para dar los permisos y crear las pestañas.
function preparar() { Object.keys(HOJAS).forEach(hoja); secreto(); MailApp.getRemainingDailyQuota(); }
