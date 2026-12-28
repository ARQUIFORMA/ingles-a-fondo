# Cuentas con Google Sheets (10 minutos, desde un ordenador)

1. Abre https://sheets.new y ponle nombre a la hoja, por ejemplo «Inglés a fondo». No la compartas con nadie.
2. Menú **Extensiones > Apps Script**. Se abre un editor con un archivo `Código.gs`.
3. Borra lo que haya, pega todo el contenido de [`Codigo.gs`](https://raw.githubusercontent.com/ARQUIFORMA/ingles-a-fondo/main/google/Codigo.gs) y pulsa guardar.
4. En el desplegable de arriba elige la función **preparar** y pulsa **Ejecutar**. Google pide permiso para esa hoja y para enviar correos (solo los códigos de recuperación). Como el programa es tuyo y no está verificado, avisa: **Configuración avanzada > Ir a…** y acepta. En la hoja aparecen las pestañas Usuarios, Datos y Sesiones.
5. **Implementar > Nueva implementación**, rueda dentada, **Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario** (no «cualquier usuario con cuenta de Google»). Pulsa **Implementar**.
6. Copia la **URL de la aplicación web**, que acaba en `/exec`, y ponla en `config.json`: `{ "api": "https://script.google.com/macros/s/…/exec" }`. Al subir ese cambio, la app empieza a pedir cuenta.

Para actualizar `Codigo.gs`: pégalo entero otra vez, guarda y ve a **Implementar > Gestionar implementaciones**, lápiz, Versión: **Nueva versión**. Así la URL no cambia.

## Qué guarda
- **Usuarios**: usuario, correo, contraseña transformada de forma irreversible, último guardado, nivel, puntos, días y palabras aprendidas. Puedes mirarla; no edites las demás columnas.
- **Datos**: el progreso de cada persona, comprimido. No lo toques.
- **Reportes**: errores que cuentan los usuarios desde la app. Escribe «Hecho» en `estado` cuando los resuelvas.
- **Sesiones**: dispositivos conectados. Borrar una fila cierra esa sesión.

## Límites
- La URL no es secreta: cualquiera puede crear una cuenta, hasta 100 (`MAX_USUARIOS`). Hay freno a los intentos repetidos.
- Va bien para un grupo pequeño. Cada guardado tarda uno o varios segundos y las cuentas gratuitas de Google tienen cupos diarios.
- Quien tenga acceso a la hoja ve los correos. Es menos seguro que un servicio de identidad como Firebase: que nadie use aquí una contraseña de otro sitio.
