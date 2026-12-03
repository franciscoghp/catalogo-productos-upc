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
