# Verificación final y cierre

## Instalación desde cero

Se borró la base y se clonó el repositorio público en otra carpeta, sin credenciales, siguiendo el README.

| Comprobación | Resultado |
|---|---|
| `docker compose up -d` | Base `healthy` |
| `npm run load` | 120 filas, 5 categorías, 18 subcategorías, 119 productos, 2 usuarios, 15 por revisar |
| `npm test` | 68 de 68 |
| `npm ci` y `npm run build` del front | Correctos |
| API y front arrancados | `/health` y `/login` responden 200 |
| Ejemplo de PowerShell del README | Correcto |

Durante la prueba, el primer producto creado recibió el id 121 y se esperaba el 120. La IA repitió la carga en una base temporal y en una base limpia: la secuencia queda en 119, así que el siguiente id es el 120. Lo atribuye a una prueba de humo interrumpida que consumió un valor; las secuencias de PostgreSQL no reutilizan números.

## Cambios respecto al plan de 23 pasos

- HU-E3 quedó dentro del commit del formulario.
- Se añadieron commits que no estaban previstos: corrección de una tabla de esta carpeta, paginación y búsqueda en el front, y los ajustes de la revisión manual (mensajes, modal de confirmación y colores).

## Cómo se revisó lo que produjo la IA

- Las reglas de datos y las decisiones de seguridad se explicaron y aprobaron antes de implementarse.
- El front se revisó a mano con los roles admin y manager; de esa revisión salieron cambios.
- Cada bloque se comprobó con pruebas, compilación y llamadas reales a la API.

## Errores de la IA y cómo se detectaron

| Error | Cómo se detectó | Corrección |
|---|---|---|
| Dio por compatible `@nestjs/config` 12 | Las pruebas no podían cargarlo | Versión 4 |
| `insert()` de TypeORM ignoraba el id explícito | Al comprobar la carga contra la base | Inserción con lista explícita de columnas |
| Una edición automática rompió una tabla de esta carpeta | Revisión posterior | Reescritura del archivo |
| Recomendó una opción sobre el login por GET y a la vez dijo que elegiría otra | Se le pidió aclararlo | Reconoció la contradicción |
| Sobrestimó varias veces los tiempos | Se cuestionaron las estimaciones | Sin cambios en el código |
