# Extras

| Historia | Implementación |
|---|---|
| HU-E1 | 68 pruebas con Jest (`npm test`, `npm run test:cov` en `api/`): campos obligatorios, UPC único, login, permisos por rol sobre las rutas reales, reglas del CSV y salud |
| HU-E2 | `GET /health` público; 200 o 503 según la base. Dockerfile con Node 22 y healthcheck en `docker-compose.yml` |
| HU-E3 | Subcategorías dependientes en el formulario |

La API en contenedor está bajo el perfil `app`, para que `docker compose up -d` siga levantando solo PostgreSQL como indica el enunciado.

Verificado: contenedor `healthy`, `/health` con 503 al detener la base y recuperación al volver.
