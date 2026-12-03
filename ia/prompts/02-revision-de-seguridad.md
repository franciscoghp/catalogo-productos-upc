# Prompts: revisión del diseño de seguridad (extractos literales)

## Se cuestiona la instrucción de seguir el PDF al pie de la letra

```
Mira lo del login tambien me llama la atencion aparte que piden agregar la contraseña en query params, tu que opinas de eso, creo que no me lo mencionaste
```

```
En ningun me piden que corrija cosas que yo crea que estan incorrectas? porque ella me dice que eso lo hizo alguien sin muchos conocimientos tecnicos asi que creo que eso me puede dar pie para corregir y tambien me dijo esto por ws "Es importante mencionarle que la prueba ha sido desarrollada por alguien no técnico, por lo que en base a su criterio deberá considerar que es lo mejor para su desarrollo."
```

## Revisión de cada cambio propuesto

```
claro es que lo del login es horrible, lo del delete una sola vez lo vi y tampoco me gustó. Ahi te volvi a adjuntar la prueba en pdf, cual regla 3 ?  marcado como obsoleto ? yo diria marcado como no recomendado ni practico, no hay que compartir ni exponer nada de secretos (JWT_SECRET ) , explicame mejor esto "Usar solo el JWT_SECRET del servidor e ignorar el header	" o eplciame mejor todo el S2 con ejemplos porfa,  lo del token sin experacion no esyou muy seguro, si opinas que le pongamos una expiracion verdad? eplicame mejor el S8, explica el S9, explica s10 ,
```

```
ya vi, sera que documentamos esa regla 3 en el /ia ? listo el S2 aceptado entonces, anda de secretos desprotegidos, es una locura, s3 ok, me gusta s8 de errores , si ok, sobre s9 en donde hablan en el pdf del cors abierto ? en ningun lado veo eso, s10 ok ok
```
