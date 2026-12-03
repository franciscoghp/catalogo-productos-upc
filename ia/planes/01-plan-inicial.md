# Plan inicial (generado por la IA y ajustado en la conversación)

## Hallazgos del CSV

120 filas de datos. La prueba pide cargarlas todas y a la vez exige UPC único, numérico de 12 dígitos y con una subcategoría válida. Los datos no permiten cumplirlo sin reglas.

- Todas las filas se guardan tal como vienen en una tabla `import_rows`, con sus observaciones.
- Cada producto distinto entra en `products`, aunque tenga problemas.
- Lo irrecuperable queda en `NULL` y marcado para revisión.
- Las reglas estrictas se aplican al crear y al editar.

## Reglas de limpieza aprobadas

| Regla | Caso (Id del CSV) | Tratamiento |
|---|---|---|
| R1 | Fila repetida idéntica (2) | Un solo producto; las dos filas quedan en `import_rows` |
| R2 | Id 50 usado por dos productos | La llave del producto es el Id del CSV. El segundo recibe una llave nueva y conserva `source_id` 50 |
| R3 | UPC repetido (9 y 101) | El primero conserva el UPC; el segundo queda sin UPC y marcado |
| R4 | Cero inicial perdido (103) | Se completa a 12 dígitos; choca con el 102, así que aplica R3 |
| R5 | Notación científica `4.24E+11` (104) | UPC `NULL`: solo sobreviven tres cifras |
| R6 | Letra O en lugar de cero (105) | Se corrige y se marca |
| R7 | Espacios en el UPC (107) y minúsculas en categoría y subcategoría (108) | Recortar y pasar a mayúsculas |
| R8 | Descripción vacía (111) | Se guarda vacía y se marca |
| R9 | Categoría `BEB` con subcategoría `LAC-LEC` (112) | Se corrige a `LAC`: coinciden la descripción y el resto de leches del archivo |
| R10 | Categoría vacía (113) | Se deduce del prefijo de la subcategoría |
| R11 | Subcategoría vacía (114) | Subcategoría `SNK-SIN` (sin clasificar) |
| R12 | Fecha inexistente, 30 de febrero (115) | Fecha `NULL` y marcado |
| R13 | Fecha `15/03/2026 10:00` (116) | Se interpreta como dd/MM/yyyy en UTC |
| R14 | Modificación anterior al alta (117) | Se conserva y se marca |
| R15 | Coma sin comillas en la descripción, 10 columnas (118) | Se une la descripción partida |

Resultado esperado: 119 productos.

## Plan de commits

1. Repositorio base con compose, datos y variables de entorno
2. Documentación del uso de IA
3. Proyecto NestJS
4. Modelo de datos y migraciones
5. Lectura y limpieza del CSV
6. Carga idempotente con resumen y usuarios
7. Login
8. Guards de token y rol
9. CORS y manejo de errores
10. Categorías y subcategorías
11. Listado y detalle de productos
12. Crear y editar
13. Eliminar
14. Proyecto Next.js
15. Login y logout en el front
16. Listado y detalle según rol
17. Formulario
18. Eliminar con confirmación
19. Subcategorías dependientes (HU-E3)
20. Pruebas (HU-E1)
21. Salud y healthcheck (HU-E2)
22. README
23. Cierre de la documentación de IA

## Productos que quedan sin UPC (101, 103 y 104): aprobado

- No se inventan códigos.
- La API devuelve las observaciones de cada producto y el resumen de la carga las lista.
- El front muestra "Sin UPC", la etiqueta "Por revisar", los motivos en el detalle y un filtro. Admin y manager lo ven; solo el admin corrige.
- Al editar se exige un UPC válido y único; al guardar se quita la marca y la fila original sigue en `import_rows`.
