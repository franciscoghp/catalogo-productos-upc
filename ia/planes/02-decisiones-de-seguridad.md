# Decisiones de seguridad

## Cómo cambió el enfoque

1. La instrucción inicial (regla 3) era seguir el PDF aunque el diseño fuera inseguro y documentar cada riesgo.
2. La IA planificó bajo esa regla.
3. Al revisar el login con la contraseña en la URL, se cuestionó la regla: las historias las redactó un Product Owner no técnico y se pide aplicar criterio técnico.
4. Nuevo enfoque: el front usa la forma segura y la API mantiene las llamadas del PDF cuando eso no abre un agujero.

## Detalle

| # | El PDF pide | Alternativa | Estado |
|---|---|---|---|
| S1 | Login por GET con la contraseña en la URL | `POST /auth/login`; el GET se mantiene marcado como no recomendado | Aceptada |
| S2 | La API firma y valida con el secreto que envía el front | Solo el `JWT_SECRET` del servidor; el front no tiene ni envía secretos | Aceptada |
| S3 | Token sin expiración | `JWT_EXPIRES_IN=8h`, configurable | Aceptada |
| S4 | Contraseñas legibles en la base | Hash con bcrypt; soporte restablece en lugar de leer | Aceptada |
| S5 | El 401 indica si falló el usuario o la contraseña | Mensaje único "Credenciales inválidas" | Aceptada |
| S6 | Eliminar con GET | `DELETE /products/:id`; el GET se mantiene marcado como no recomendado | Aceptada |
| S7 | Token en el body | Todos los endpoints usan `Authorization`. El body es un respaldo: solo sin header, solo en crear, editar y eliminar, y apagable con `ALLOW_BODY_TOKEN=false` | Aceptada (condiciones propuestas por la IA) |
| S8 | Errores con detalle técnico | Mensaje genérico con identificador; el detalle va al log | Aceptada |
| S9 | Aceptar peticiones desde cualquier origen | La IA propuso limitar orígenes. Se sigue el PDF: `CORS_ORIGIN=*` por defecto, restringible. El token no viaja en cookies, así que otra web no puede usar la sesión | Cambiada: se sigue el PDF |
| S10 | El front envía los campos de auditoría | Los asigna el servidor; los enviados se aceptan y se ignoran | Aceptada |
| S11 | Token en `localStorage` | Se mantiene como pide el PDF, con expiración y sin HTML sin escapar. Para producción: cookie `httpOnly` en lugar de `localStorage`, que aquí chocaría con el token en `Authorization` y el CORS abierto | Aceptada |

## Eliminación: opciones que se evaluaron

- La IA propuso responder a GET y DELETE en `/products/:id/delete`.
- Se planteó usar solo DELETE.
- Se consideró dejar solo el GET del PDF.
- Con el nuevo enfoque quedó S6.

## localStorage y cookie a la vez

Se preguntó si convenía usar ambos. La IA lo desaconsejó: la copia en `localStorage` sigue expuesta a XSS y la cookie añade riesgo de CSRF, en especial con la eliminación por GET.

## Login implementado

`POST /auth/login` y, como no recomendado, `GET /auth/login` (responde con `Deprecation: true`). Si el usuario no existe se compara igualmente contra un hash ficticio, para que ambos fallos tarden parecido.

### Error de la IA detectado por las pruebas

La IA instaló `@nestjs/config` 12 y lo dio por compatible al ver solo sus dependencias declaradas. Es un paquete solo ESM: Jest no podía cargarlo. Se bajó a la versión 4.

## Guards implementados

- Globales: toda ruta exige token salvo las marcadas con `@Public()` (login y carga).
- `X-Jwt-Secret` no se lee; un token firmado con otro secreto recibe 401.
- Respaldo del token en el body: sin header, solo en escritura (incluida la eliminación por GET) y con `ALLOW_BODY_TOKEN` distinto de `false`.

### Fallo de entorno al probar

Una suite de Jest falló con "heap out of memory" usando solo 47 MB. La IA comprobó que Windows tenía agotada la memoria comprometible. Las pruebas se ejecutan ahora en un solo proceso (`--runInBand`).

## Se evaluó apagar el login por GET

Se propuso dejarlo sin funcionar. La IA advirtió que el enunciado lo exige en la definición de terminado de la HU-03 y planteó tres opciones. Su respuesta fue contradictoria (recomendaba una y decía preferir otra) y se le pidió aclararlo. Decisión: se mantiene funcionando, marcado como no recomendado; el front usa solo POST.
