| S11 | Token en `localStorage` | Se mantiene, con expiración y sin HTML sin escapar. La alternativa es una cookie `httpOnly` en lugar de `localStorage` | Propuesta || S9 | Aceptar peticiones desde cualquier origen | Se sigue el PDF: `CORS_ORIGIN=*` por defecto, restringible. El token no viaja en cookies, así que otra web no puede usar la sesión | Cambiada: se sigue el PDF || S7 | Token en el body | Todos los endpoints usan `Authorization`. El body es un respaldo: solo sin header, solo en crear, editar y eliminar, y apagable con `ALLOW_BODY_TOKEN=false` | Aceptada (condiciones propuestas por la IA) || S5 | El 401 indica si falló el usuario o la contraseña | Mensaje único "Credenciales inválidas" | Aceptada || S4 | Contraseñas legibles en la base | Hash con bcrypt; soporte restablece en lugar de leer | Aceptada |# Decisiones de seguridad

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
| S4 | Contraseñas legibles en la base | Hash con bcrypt; soporte restablece en lugar de leer | Propuesta |
| S5 | El 401 indica si falló el usuario o la contraseña | Mensaje único | Propuesta |
| S6 | Eliminar con GET | `DELETE /products/:id`; el GET se mantiene marcado como no recomendado | Aceptada |
| S7 | Token en el body | El front usa `Authorization`; la API también lo acepta en el body | Propuesta |
| S8 | Errores con detalle técnico | Mensaje genérico con identificador; el detalle va al log | Aceptada |
| S9 | Aceptar peticiones desde cualquier origen | Lista de orígenes en `CORS_ORIGIN` | Propuesta |
| S10 | El front envía los campos de auditoría | Los asigna el servidor; los enviados se aceptan y se ignoran | Aceptada |
| S11 | Token en `localStorage` | Se mantiene como pide el PDF; la alternativa es una cookie `httpOnly` | Propuesta |

## Eliminación: opciones que se evaluaron

- La IA propuso responder a GET y DELETE en `/products/:id/delete`.
- Se planteó usar solo DELETE.
- Se consideró dejar solo el GET del PDF.
- Con el nuevo enfoque quedó S6.

## localStorage y cookie a la vez

Se preguntó si convenía usar ambos. La IA lo desaconsejó: la copia en `localStorage` sigue expuesta a XSS y la cookie añade riesgo de CSRF, en especial con la eliminación por GET.
