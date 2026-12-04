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

## Cierre de las decisiones de seguridad y modelo

```
lo del cors, creo que podemos hacerle caso y aceptar peticiones desde cualquier origen para no tener problemas de conexión con el Front, que opinas ? s4 correcto, nadie puede leer las contraseñas, hay que usar hash, s5 correcto, solamente credenciales invalidas, s7, respoecto a los token quiero que todos los endpoints los manejen de una unica manera, en Authorization es lo mejor, si el API lo acepta en el body puede ser pero condicional, s9 ya te lo escribi de primero, y s11 creo que esta bien que token se guarde en el localStorag, no hay riesgos con eso? podriamos hacerlo con ambos localStorage y httpOnly, no crees ? todo lo que estamos cambiando lo estas docum,entando no ? para la defensa ? Si me gustaria que la categoria del prodcuto se vea en el producto, se ve mas limpio asi, me gusta tu porpuesta de los nombres de las categotias y subcategorias,
```

## Dudas sobre localStorage, productos sin UPC y el paso de limpieza

```
cual es el problema bien explicado de la solucion recomendada (s11) ?, y no debemos proponer algo respecto a los que no tienen UPC ? Como probamos que no se repita las siguientes compilaciones ? Te pedi que me explicaras mejor el S11 para confirmarte , me gustaria hacer lo que pide el pdf pero si es muy riesgoso y poco recomendable no, que tan critico es en el localstorage , explicame s11, Token en el body: ¿te sirven las condiciones (solo sin header, solo en crear, editar y eliminar, y apagable)? Si me gusta eso. son las 4:17 vzla, Los nombres de categorias y subcategorias me gustam, aceptado, explicame mejor otra vez que te refiers con "parser real", "sin base de datos", no entendi muy bien esa oracione "Voy a escribir la lectura del archivo con un parser real, conservando cada línea cruda, y las reglas R1 a R15 como funciones puras, sin base de datos, para que sean fáciles de probar, explicar y cambiar en vivo. Incluirá sus pruebas con Jest, lo que ya adelanta parte de la HU-E1."
```

```
en el pdf dice que se debe guardar en el locaStorage para mantener la sesion , en que otra forma dices tu para mantenerla abierta y olvidarnos del locaStorage  ? podemos hacer lo que recomiendas pero dime cual es la mejor manera porfavor la de cookie? . Esas etiquetar o marcas me parece bien, pero respondeme donde se van a ver (back y/o front) esas etiquetas o marcas ?   Son 23 pasos no ?     lo unico que no entendi bien fue lo de "Y si en la defensa te piden "ahora el 104 debe rechazarse", cambias una función.", cuales flechas ?
```

## Comportamiento de la recarga

```
si s11 la que recomiendas, ok. que son las "las reglas que comparan filas" ? Un producto editado conserva la edición. Si , "Un producto eliminado no reaparece." bueno si alguien mas vuelve a cargar un producto en el futuro que ya habia sido eliminado, porque no lo cargariamos? creo que ahi hay que cargarlo si no esta en la DB y ya,
```

## Ritmo de trabajo

```
a este ritmo a que hora crees que terminemos ? si me da chance de salir unas 2h o mejor no salgo ? sigue 7 y 8, me gustaria que hicieramos todo lo mas rapido pero optimo posible
```

## Bloque de la API (pasos 9 a 13)

```
pongamos el GET login pero sin funcionar, quizas solo en el front y comentado en el back, no saldre ya. sigue 9 a 13. me parece increible esos timepos estimados sin salir, osea, casi que 3.30 horas mas trabajando? tanto ?
```

## Login por GET y bloque del front

```
eligirias B pero recomiendas A, como es eso ? me gusta un poco mas la A. sigue 14 a 19
```

## Revisión manual del front y extras

```
podriamos ponerle paginacion al front. sigue 20 y 21. Para ver el 104 , no puedo identicarlo en la lista,igual ya vi los 3 sin upc, por los mensajes obligatorios "upcCode es obligatorio" el campo sin camelCase, sino algo normal ej: Upc code es obligatorio , igual categoryCode  y subCategoryCode . Los campos de auditoria si deben ser mostrados en el front ? porque yo veo que no hacen nada ahi. La confirmacion de eliminacion hazlo con un modal, no con un alert del navegador porfavor, de resto, todo lo del admin todo OK. y manager ok tambien, me falto probar a mano el  /products/new: dice que solo puede consultar., dame un ejemplo para hacerlo rapido.  Ponle un poquito mas de color verde o azul a los estilos. sigue 20 y 21
```

## Verificación y cierre

```
continua porfavor
```

```
sigue 22 y 23, y puedes borrar la base. Que tiene mas valor para ellos node o docker?
```

## Archivo .env y versiones de Node

```
si me pidieron que incluuera el .env ? tu sabes que ese no se sube , ya lei que si djeron que lo subiera pero tengo que resaltar que es una una tecnica nada recomendable. DOnde dicen >=20, muestramelo ? dice solo Node.js 20 LTS o 22 LTS.
```

Resultado: el README advierte que versionar el `.env` no es recomendable y declara Node 20 LTS o 22 LTS, comprobados en contenedores.

## Ensayo general antes de entregar

```
ok y porque no estaba instalado Jest  ? eso no le pasara a ellos ? tengo queestar totalmente seguro.
```

Resultado: la sección de pruebas del README no incluía `npm ci`; quien usara solo la API en Docker no tendría Jest instalado. Se añadió y se comprobó en un clon nuevo.

## Pasos del README para copiar y pegar

```
mejor separame base de datos de api porfavor, dejala 1. Base de datos
 y 2. API y carga inicial como ya la tenemos pero con las respectivas correciones que acabas de hacer y subela
```

Resultado: los pasos incluyen el clonado y las carpetas, sin comentarios dentro de los comandos y con `--wait` para esperar a la base.
