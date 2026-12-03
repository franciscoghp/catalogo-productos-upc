# API: decisiones de implementación (propuestas por la IA y aprobadas en bloque)

| Tema | Decisión |
|---|---|
| Obligatorios | `upcCode` (12 dígitos exactos), `categoryCode`, `subCategoryCode`. La descripción es opcional porque el enunciado no la exige |
| Errores | 400 validación o subcategoría ajena, 401 sin token, 403 rol, 404 inexistente, 409 UPC repetido, 500 genérico con `errorId` |
| Edición | `PUT /products/:id`; una edición válida quita las marcas de revisión |
| Eliminación | `DELETE /products/:id`; `GET /products/:id/delete` como no recomendado |
| Auditoría | Autor y fechas los asigna el servidor |
| Formato | UPC como texto de 12 dígitos; fechas `YYYY-MM-DDTHH:mm:ssZ` |
| Listado | Sin paginación: el enunciado pide ver todo el catálogo |

Verificado de extremo a extremo contra una base temporal: crear, duplicado, subcategoría incoherente, campos vacíos, rol manager, token en el body, edición y eliminación.
