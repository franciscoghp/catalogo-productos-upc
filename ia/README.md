# Uso de inteligencia artificial

## Herramientas

| Herramienta | Uso |
|---|---|
| Claude Code (extensión de VS Code, modelo Claude Sonnet 5.5) | Lectura del material de la prueba, análisis del CSV, propuestas de diseño, escritura de archivos y ejecución de comandos |

## Cómo trabajamos

- Paso a paso: antes de cada paso la IA explica qué va a hacer y después se hace un commit.
- Las decisiones de datos y de diseño se proponen y se aprueban antes de implementarse.
- Los commits los ejecuta Claude Code al cerrar cada paso.

## Contenido

| Carpeta | Qué hay |
|---|---|
| [prompts/](prompts/) | Extractos literales de los prompts usados |
| [planes/](planes/) | Plan de trabajo, reglas de limpieza del CSV y decisiones de seguridad |

La [verificación final](planes/07-verificacion-y-cierre.md) recoge la instalación desde cero, los cambios respecto al plan y los errores de la IA que se detectaron.

## Qué aceptamos, modificamos y descartamos

| Tema | Propuesta de la IA | Decisión | Por qué |
|---|---|---|---|
| ORM | Prisma | **Descartado**: TypeORM | Preferencia propia; importa la soltura para el cambio en vivo |
| NestJS | Versión 11 y no la 12 | **Aceptado** | Estabilidad y familiaridad |
| Node | Desarrollar en 24, declarar `>=20` y usar 22 en Docker | **Aceptado** | El PDF pide 20 o 22 LTS |
| Id de producto | Llave propia y el Id del CSV solo como referencia | **Modificado**: la llave es el Id del CSV y solo el Id repetido (50) recibe una llave nueva | Facilita comparar la base con el archivo |
| Reglas del CSV | R1 a R15 | **Aceptadas** (R2 modificada) | Ver [plan inicial](planes/01-plan-inicial.md) |
| Diseño inseguro del PDF | Seguirlo al pie de la letra y documentar riesgos (instrucción inicial) | **Cambiado**: implementar la alternativa segura y mantener compatibilidad donde no abra un agujero | Las historias las redactó un Product Owner no técnico y se pide aplicar criterio técnico. Ver [decisiones de seguridad](planes/02-decisiones-de-seguridad.md) |
| Expiración del token | No expirar, como dice el PDF | **Cambiado**: expira en 8 horas, configurable | Un token robado no debe servir para siempre |
| Secreto del JWT | Aceptar el que envía el front | **Descartado** | Cualquiera podría firmarse un token de administrador |
| Contraseñas | Hash con bcrypt y mensaje de login único | **Aceptado** | Nadie debe poder leer contraseñas ni averiguar qué usuarios existen |
| CORS | Limitar al origen del front | **Descartado**: cualquier origen, configurable | Lo pide el PDF y el token no viaja en cookies |
| Categoría en el producto | Obtenerla solo a través de la subcategoría | **Modificado**: columna propia con llave foránea compuesta | Se ve directamente en el producto y la base impide incoherencias |
| Nombres de categorías | Asignarlos, porque el CSV solo trae códigos | **Aceptado** | Listas legibles en el formulario |
| Versión de TypeORM | 0.3 y no la 1.x | Elegida por la IA | Estable con NestJS 11 y conocida |
| Recarga tras eliminar | Un producto eliminado no reaparece | **Modificado**: si no está en la base, se vuelve a crear | El CSV es la fuente oficial y la carga debe incluir todas sus filas |
