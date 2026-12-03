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
