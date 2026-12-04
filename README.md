# Catálogo de Productos UPC

Aplicación full-stack para cargar un catálogo desde CSV a PostgreSQL y administrarlo con roles.

| Pieza | Tecnología | Puerto |
|---|---|---|
| API (`api/`) | NestJS 11, TypeORM 0.3 | 3000 |
| Front (`web/`) | Next.js 16, React 19, Tailwind | 3001 |
| Base de datos | PostgreSQL 16 (Docker) | 5432 |

Historias implementadas: HU-01 a HU-04 y los extras HU-E1, HU-E2 y HU-E3.

## Requisitos

- Docker con Compose v2
- Node.js 20 LTS (20.12 o superior) o 22 LTS, con npm. Comprobado con 20 y 22; desarrollado con 24. La imagen Docker de la API usa Node 22
- Puertos 3000, 3001 y 5432 libres

El archivo `.env` está incluido: no hay que configurar nada.

> **Advertencia: subir el `.env` al repositorio es una práctica nada recomendable.** Se hace únicamente porque el enunciado lo pide, para evaluar sin configurar. Solo contiene valores de prueba. En un proyecto real el `.env` va en `.gitignore`, se publica un `.env.example` sin secretos y los secretos se guardan en un gestor de secretos.

## Levantar el proyecto

Los bloques se pueden copiar y pegar en orden.

### 1. Base de datos

```bash
git clone https://github.com/franciscoghp/catalogo-productos-upc.git
cd catalogo-productos-upc
docker compose up -d --wait
docker compose ps
```

`--wait` espera a que la base esté lista: `db` debe aparecer como `healthy`.

### 2. API y carga inicial

En la misma terminal:

```bash
cd api
npm ci
npm run load
npm run start:prod
```

`npm run load` crea las tablas, carga el CSV y los usuarios. La API queda en http://localhost:3000.

### 3. Front

En otra terminal, abierta en la misma carpeta donde se clonó:

```bash
cd catalogo-productos-upc/web
npm ci
npm run build
npm start
```

El front queda en http://localhost:3001.

Para desarrollar: `npm run start:dev` en `api/` y `npm run dev` en `web/`.

### Alternativa: API en Docker

Sustituye al paso 2. Desde la carpeta `catalogo-productos-upc`, después del paso 1:

```bash
docker compose --profile app up -d --build --wait
curl -X POST http://localhost:3000/load
```

Levanta la base y la API con healthcheck, y ejecuta la carga. Después se levanta el front como en el paso 3.

## Carga inicial

Se puede ejecutar de dos formas, y las veces que haga falta:

| Forma | Comando |
|---|---|
| Terminal | `npm run load` dentro de `api/` |
| Endpoint (sin token) | `curl -X POST http://localhost:3000/load` |

Devuelve un resumen con filas leídas, registros creados, totales y los productos marcados para revisión.

Resultado con el archivo entregado: **120 filas, 5 categorías, 18 subcategorías, 119 productos y 2 usuarios.**

Al repetirla no se duplica nada: las ediciones se conservan y los productos eliminados se vuelven a crear.

Para empezar de cero: `docker compose --profile app down -v`.

## Credenciales de prueba

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin | Consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager | Solo consultar |

## Ejemplo de login

Recomendado:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@prueba.local","password":"Admin123!"}'
```

El del enunciado, que funciona pero **no se recomienda**:

```bash
curl "http://localhost:3000/auth/login?username=admin@prueba.local&password=Admin123!"
```

En PowerShell:

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://localhost:3000/auth/login -ContentType "application/json" -Body '{"username":"admin@prueba.local","password":"Admin123!"}'
Invoke-RestMethod -Uri http://localhost:3000/products -Headers @{ Authorization = "Bearer $($login.accessToken)" }
```

## Endpoints

| Método y ruta | Descripción | Acceso |
|---|---|---|
| `POST /auth/login` | Devuelve `{ accessToken }` | Público |
| `GET /auth/login?username=&password=` | Igual. No recomendado | Público |
| `GET /products` | Todos los productos | admin, manager |
| `GET /products/:id` | Detalle | admin, manager |
| `POST /products` | Crear | admin |
| `PUT /products/:id` | Editar | admin |
| `DELETE /products/:id` | Eliminar | admin |
| `GET /products/:id/delete` | Eliminar. No recomendado | admin |
| `GET /categories` | Categorías | admin, manager |
| `GET /categories/:categoryCode/subcategories` | Subcategorías | admin, manager |
| `POST /load` | Carga inicial | Público |
| `GET /health` | Estado de la API y la base | Público |

El token va en `Authorization: Bearer <token>`.

Cuerpo para crear o editar:

```json
{
  "upcCode": "000000000017",
  "upcDescription": "Producto de ejemplo",
  "categoryCode": "LAC",
  "subCategoryCode": "LAC-LEC"
}
```

| Código | Cuándo |
|---|---|
| 400 | Falta un campo, el UPC no tiene 12 dígitos o la subcategoría no pertenece a la categoría |
| 401 | Sin token, token inválido o credenciales incorrectas |
| 403 | El rol no permite la operación |
| 404 | El producto o la categoría no existe |
| 409 | El UPC ya existe |
| 500 | Error inesperado, con un `errorId` para buscarlo en el log |
| 503 | `/health` cuando la base no responde |

## Pruebas

Desde la carpeta `catalogo-productos-upc`:

```bash
cd api
npm ci
npm test
npm run test:cov
```

`npm ci` instala Jest y es necesario aunque la API corra en Docker. `test:cov` añade la cobertura.

Cubren las reglas de limpieza del CSV, campos obligatorios, UPC único, login, permisos por rol y salud. No necesitan base de datos.

## Variables de entorno

| Variable | Valor | Uso |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | Ver `.env` | docker-compose |
| `DATABASE_URL` | `postgresql://prueba:prueba123@localhost:5432/productos_upc` | API |
| `JWT_SECRET` | Valor de prueba | Firma del token, solo en el servidor |
| `JWT_EXPIRES_IN` | `8h` | Expiración. Vacío: no expira |
| `API_PORT` | `3000` | Puerto de la API |
| `ALLOW_BODY_TOKEN` | `true` | Acepta el campo `token` en el body al modificar |
| `CORS_ORIGIN` | `*` | Orígenes permitidos, separados por comas |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000` | URL de la API para el front |

## Modelo de datos

```
categories 1──N subcategories 1──N products
users                              import_rows N──1 products
```

- `products.upc_code` es `BIGINT` (12 dígitos no caben en 32 bits), único y con `CHECK`. La API lo devuelve como texto de 12 dígitos para conservar el cero inicial.
- `products` guarda `category_code` y `subcategory_code` con una llave foránea compuesta: la base rechaza combinaciones incoherentes.
- El `id` del producto coincide con el `Id` del CSV. `source_id` conserva el original.
- `import_rows` guarda cada fila del CSV tal como llegó.
- El esquema se crea con migraciones que se ejecutan al arrancar.

## Supuestos y decisiones

El enunciado indica que las historias las redactó un perfil no técnico y que se aplique criterio. El enfoque fue **usar la forma segura y mantener las llamadas del enunciado cuando eso no abre un agujero**.

### Seguridad

| El enunciado pide | Riesgo | Qué se hizo | Alternativa o mejora |
|---|---|---|---|
| Login por GET con la contraseña en la URL | Queda en logs, proxies e historial | `POST /auth/login`, que usa el front. El GET sigue disponible, marcado con `Deprecation` | Retirar el GET |
| El front envía `JWT_SECRET` y la API firma con él | Cualquiera firma un token de admin con su propia clave | **No implementado.** Se usa solo el secreto del servidor; `X-Jwt-Secret` se ignora y el front no tiene secretos | Secreto en un gestor de secretos y rotación |
| Token sin expiración | Un token robado sirve para siempre | Expira en 8 horas (`JWT_EXPIRES_IN`) | Refresh token y revocación |
| Contraseñas legibles para soporte | Una fuga de la base expone todas las cuentas | **No implementado.** Hash con bcrypt | Flujo de restablecimiento |
| El 401 indica si falló el usuario o la contraseña | Permite descubrir cuentas | Mensaje único "Credenciales inválidas" | Limitar intentos |
| Eliminar con GET | Un precargador o rastreador puede borrar datos | `DELETE /products/:id`, que usa el front. El GET sigue disponible y exige token y rol | Retirar el GET |
| Token en el body al modificar | Acaba en registros de peticiones | El front usa siempre `Authorization`. El body es un respaldo, solo si no hay header y solo al modificar | `ALLOW_BODY_TOKEN=false` |
| Token en `localStorage` | Un XSS puede leerlo | **Implementado como se pide.** Expiración y sin HTML sin escapar | Cookie `httpOnly`, `Secure`, `SameSite` con protección CSRF |
| Errores con detalle técnico | Revela tablas, consultas y rutas | Mensaje genérico con `errorId`; el detalle queda en el log | Registro centralizado |
| Aceptar cualquier origen | Cualquier web puede llamar a la API | **Implementado como se pide** (`*`). El token no viaja en cookies | `CORS_ORIGIN` con la lista del front |
| El front envía autores y fechas | Se pueden falsear | El formulario los muestra y envía; **los asigna el servidor** | Historial de cambios |
| Carga sin token | Cualquiera puede ejecutarla | Implementado como se pide | Restringirla a admin o dejar solo el comando |
| Subir el `.env` al repositorio | Los secretos quedan públicos y en el historial de Git. **Nada recomendable** | **Implementado como se pide**, solo con valores de prueba | `.env` en `.gitignore`, gestor de secretos y rotación de cualquier secreto publicado |

### Datos del CSV

El archivo tiene errores y a la vez se pide cargar todas sus filas. Todas se conservan tal cual en `import_rows`; lo irrecuperable queda en `NULL` y marcado para revisión. Las reglas estrictas se aplican al crear y editar.

| Id del CSV | Problema | Tratamiento |
|---|---|---|
| 2 | Fila repetida idéntica | Un solo producto; ambas filas se conservan |
| 50 | Id usado por dos productos | El segundo recibe el `id` 119 y conserva `source_id` 50 |
| 101 | UPC igual al del 9 | Sin UPC |
| 103 | Falta el cero inicial y, al completarlo, repite el del 102 | Sin UPC |
| 104 | UPC en notación científica (`4.24E+11`) | Sin UPC: solo sobreviven tres cifras |
| 105 | Letra O en lugar de cero | Corregido |
| 107 | Espacios en el UPC | Recortados |
| 108 | Códigos en minúsculas | En mayúsculas |
| 109, 110 | Comas y comillas escapadas | Válidos; requieren un parser CSV |
| 111 | Sin descripción | Se guarda vacía |
| 112 | Categoría `BEB` con subcategoría `LAC-LEC` | Corregida a `LAC` según la descripción y el resto del archivo |
| 113 | Sin categoría | Deducida de la subcategoría |
| 114 | Sin subcategoría | `SNK-SIN` (sin clasificar) |
| 115 | 30 de febrero | Fecha `NULL` |
| 116 | Fecha `15/03/2026 10:00` | Interpretada como dd/MM/yyyy en UTC |
| 117 | Modificación anterior al alta | Se conserva |
| 118 | Coma sin comillas en la descripción | Columnas reunidas |

En el front aparecen como "Sin UPC" o "Por revisar", con sus motivos y un filtro. Al editarlos con datos válidos se quita la marca.

### Otros supuestos

- Los nombres de categorías y subcategorías no vienen en el CSV: se asignaron en `api/src/load/catalog-names.ts`.
- `upcDescription` es opcional, porque el enunciado solo exige `upcCode`, `categoryCode` y `subCategoryCode`.
- El listado no pagina en la API, porque se pide ver todo el catálogo. El front pagina en el navegador y ofrece "Todos".
- Las fechas se devuelven como `YYYY-MM-DDTHH:mm:ssZ`.

### Limitaciones conocidas

- No hay límite de intentos de login ni revocación de tokens.
- El aviso de UPC repetido en el front descarga todo el catálogo, como pide la HU-02; no escala.
- Si se modifica una línea del CSV, la carga la trata como una fila nueva.
- No hay pruebas automatizadas del front.

## Uso de inteligencia artificial

Documentado en [ia/](ia/README.md).
