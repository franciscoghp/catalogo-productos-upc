# Prompts: arranque y análisis (extractos literales)

## Prompt inicial

```
Vamos a construir una prueba técnica de una empresa. Lee primero estos archivos: D:\Downloads\paquete_candidato\PruebaTecnica_Productos_UPC.pdf, README.md, docker-compose.yml, .env.example y data\productos.csv. Es un catálogo de productos UPC: backend NestJS, front Next.js y PostgreSQL con Docker. Las historias de usuario HU-01 a HU-04 son obligatorias y HU-E1 a HU-E3 son extras. La fecha límite de entrega es hoy a las 10:00 pm hora de El Salvador, que son las 12:00 am de Venezuela. Después hay una sesión de defensa de 30 a 45 minutos con un cambio en vivo sobre el código, así que necesito entender todo lo que se construya.

Esta carpeta es la raíz del proyecto y se llama catalogo-productos-upc. Haz git init aquí y conéctala al repositorio público de GitHub cuyo enlace te daré en el siguiente mensaje. Copia a la raíz el docker-compose.yml, la carpeta data con el CSV y el .env.example (y crea el .env que piden subir con las credenciales de prueba del paquete). Guarda el PDF y el README original del paquete en una carpeta referencia/ que NO se suba (agrégala al .gitignore). El README del repositorio lo escribimos nosotros.

Reglas de trabajo:
1. Trabajamos paso a paso. Antes de cada paso me explicas qué vas a hacer, y después de cada paso hacemos un commit con Conventional Commits en español y un mensaje claro. Nunca un commit gigante. Apunta a entre 15 y 25 commits y súbelos al repositorio con push.
2. Mantén la carpeta ia/ al día (README.md, prompts/, planes/) con lo real: las herramientas usadas (Claude Code), mis prompts reales, los planes y qué aceptamos, modificamos y descartamos, y por qué. Nada inventado ni retocado.
3. Sigue el PDF aunque el diseño sea inseguro (secreto JWT enviado por el front, token sin expiración, login con GET y contraseña en la URL, eliminar con GET, token en el body, contraseñas legibles en la base de datos, errores con detalle técnico, CORS abierto), pero documenta cada riesgo y su alternativa segura en el README, en la sección Supuestos y decisiones.
4. El CSV está sucio (UPC repetidos, mal formados o con ceros perdidos, campos vacíos, categorías inconsistentes, fechas inválidas, columnas corridas). No decidas solo cómo tratarlo: propón reglas claras y pregúntame antes de implementarlas. Guarda el UPC con un tipo de 64 bits.
6. Mi entorno: Windows, Docker Desktop y Node v24. Verifica las versiones antes de empezar.
7. Al terminar, redáctame un correo corto para responder al reclutador con el enlace del repositorio, listo para copiar y pegar, sin asteriscos ni formato markdown.

Primer paso, sin escribir código todavía: dime qué entendiste de la prueba, qué dudas tienes y el plan de commits.
```

## Respuesta a las dudas y reglas del CSV

```
https://github.com/franciscoghp/catalogo-productos-upc , proque el El token sin exp?  no veo ese JWT_EXPIRES_IN en la prueba. Hagamos DELETE /products/:id/delete, no GET. El token debe ir en Authorization , vamos con typeORM, vale nest 11, creo yo tengo la 9 en mi global, node ok lo que dijiste
```

```
ahora las reglas de r1 a r15: r1, pero propuesta ok, r2: cual es la llave propia ? pero de acuerdo, el id del CSV es solo una referencia, r3: ok, r4: asumo que hablas del id que se perdio el cero inicial?, si es asi y cada upc debe tener 12 digitos, ok ese, r5: porque es irrecuperanle? y si resuelves la notacion creo que seria 424000000000, no? pero tendria 13 digitos ese, informame, r6: asumir que si es 0 y marca lo que tengas que marcar, ok, r7: donde esta el espacio en 107, no me dijiste que propierdad fue? la minuscula la veo en  la subcategoria del 108, pero si estoy de acerudo en la propuesta ok, r8: ok, r9: porque manda la subcategoria ? porque tomas esa decision ? , r10: ok, r11:  ok, r12: ok, r13: ok llevarlo a UTC como todas, r14: ok si marcar, r15: no entendi esta. La prugunta sobre los commits es si esos commits los hare yo manualmente a esas horas que propones
```

## Identificadores, casos pendientes y eliminación

```
OK me encantaria que las id de cada prodcuto en la DB sea el mismo que recibo en el CSV, en el caso del id 50, el primero lo guardas con el id y source_id 50, y el segundo source_id 50 para tenerlo registrado que llego repetido y la llave propia como tu propones, te parece bien eso ? es practico ? . r4 ok, r5 ok comprendo, r7 ok, r9 ok, la descripcion Cereal Maíz Azucarado 500g no tiene coma yo no la veo en el excel, pero si entiendo lo que dices pero porque en el excel no se ve que tenga coma ? si acepto tu solucion de r15. Respecto a Eliminar: necesito una confirmación. quieres que le pregunto a la reclutadora ? Lo que veo es que ellos especifican en la ruta del endpoint GET /products/:id/delete que esa ruta es para eliminar (... /delete) porque lo colocan en la ruta, asi que si tiene sentido, porque crees que lo piden asi ? ahora que lo pienso no es tanta locura pero yo no lo haria asi si fuera mi decision, creo que hau que ahcerlo como ellos piden, que opinas no ves mas problemas? dime antes de continuar con esa duda del delete .
```

```
repecto a la expiracion, hazlo como lo dicen en la pruba, el token no expira
```
