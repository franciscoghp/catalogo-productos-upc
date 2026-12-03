# Modelo de datos

| Tabla | Contenido | Restricciones |
|---|---|---|
| `categories` | `code`, `name` | `code` es la llave |
| `subcategories` | `code`, `name`, `category_code` | Única la pareja (`category_code`, `code`) |
| `products` | `id`, `source_id`, `upc_code`, `upc_description`, `category_code`, `subcategory_code`, fechas, autores, `observations` | `upc_code` BIGINT único y de hasta 12 dígitos; llave foránea compuesta a `subcategories` |
| `users` | `username`, `password_hash`, `role` | `username` único |
| `import_rows` | Fila cruda del CSV, línea, huella, observaciones, producto | Única (`row_hash`, `occurrence`) |

- `upc_code` admite `NULL` solo para las filas del CSV sin un código utilizable.
- La llave compuesta hace que la base rechace una subcategoría ajena a la categoría.
- El esquema se crea con migraciones que se ejecutan al arrancar la API.

## Verificación hecha contra PostgreSQL

- Insertar `BEB` con `LAC-LEC`: rechazado por la llave foránea.
- Repetir un UPC: rechazado por la restricción única.
- Dos productos sin UPC: permitido.

## Lectura y limpieza (`api/src/load/`)

El CSV se lee con `csv-parse` conservando cada línea original. Las reglas R1 a R15 son funciones puras, separadas de la base de datos. Verificado con Jest sobre el archivo real: 120 filas, 119 productos, 3 sin UPC y 15 marcados para revisión.

Además de las reglas aprobadas, la IA añadió dos salvaguardas para casos que este archivo no tiene: una fila sin categoría ni subcategoría va a `GEN` / `GEN-SIN`, y una fila imposible de interpretar se conserva en `import_rows` sin crear producto.

## Carga (`POST /load` y `npm run load`)

| Situación al recargar | Resultado |
|---|---|
| La fila ya tiene su producto | No se toca: se conservan las ediciones |
| El producto fue eliminado | Se vuelve a crear |
| Otro producto tomó su UPC | Se crea sin UPC y marcado para revisión |

- Todo ocurre en una transacción con un bloqueo de PostgreSQL para cargas simultáneas.
- La secuencia de `id` se adelanta después de insertar los Id del CSV.

### Fallo encontrado al probar

La primera versión generada por la IA insertaba con `insert()` de TypeORM, que en PostgreSQL ignora un `id` explícito. La llave foránea de `import_rows` lo detectó y la transacción deshizo toda la carga. Se corrigió nombrando las columnas.

### Verificación hecha

En una base temporal: dos `POST /load` simultáneos sobre base vacía (119 productos una sola vez), edición conservada, productos eliminados recreados, conflicto de UPC marcado y siguiente producto nuevo con `id` 120.
