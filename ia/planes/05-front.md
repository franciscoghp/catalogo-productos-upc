# Front: decisiones de implementación

| Tema | Decisión |
|---|---|
| Framework | Next.js 16 con App Router y Tailwind. La IA quitó de la plantilla `cacheComponents`, `partialPrefetching` y el compilador de React |
| Secretos | Ninguno en el navegador: no existe `NEXT_PUBLIC_JWT_SECRET` ni se envía `X-Jwt-Secret` |
| Sesión | Token en `localStorage`; un 401 o la expiración devuelven al login |
| Token | Siempre en `Authorization`, también al crear, editar y eliminar |
| Roles | El manager no ve crear, editar ni eliminar; la API lo impone con 403 |
| UPC repetido | El front consulta el listado antes de enviar, como pide la HU-02. La garantía está en la API y en la base |
| Auditoría | El formulario la muestra y la envía; el servidor asigna sus propios valores |
| Eliminación | Enlace en la tabla con confirmación, usando `DELETE` |
| HU-E3 | Se implementó junto al formulario: sin ella no se cumplía bien la selección de la HU-02 |
