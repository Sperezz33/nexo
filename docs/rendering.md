# Arquitecturas de rendering en apps/web (paso 16)

Salida de `npm run build` en `apps/web` (Next.js 16.5):

```
Route (app)
┌ ƒ /
├ ○ /_not-found
├ ○ /acerca
├ ƒ /catalogo
├ ○ /coordinacion
├ ○ /equipos
├ ƒ /formacion/[id]
├ ƒ /heroes/[id]
└ ○ /ingresar

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

| Ruta                                     | Modo                        | Por qué                                                                                                 |
| ---------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------- |
| `/`                                      | Servidor bajo demanda (SSR) | `cargarCatalogoServidor` usa `cache: "no-store"`: las misiones llegan frescas en el HTML inicial.       |
| `/catalogo`                              | SSR + componente cliente    | El servidor trae los 18 héroes en el HTML; `FiltrosCatalogo` ("use client") filtra sin volver a pedir.  |
| `/heroes/[id]`                           | SSR                         | Funciona al abrir, recargar o compartir la URL; un id inválido o un 404 de la API llama a `notFound()`. |
| `/formacion/[id]`                        | SSR                         | Misión y héroes del servidor; el equipo vive en el Context del cliente.                                 |
| `/acerca`                                | Estático (SSG)              | `dynamic = "force-static"` y sin datos remotos: se genera una vez en el build.                          |
| `/equipos`, `/ingresar`, `/coordinacion` | Estático + cliente          | El HTML es fijo; los datos dependen del token en memoria y se piden desde el navegador.                 |

## no-store frente a datos estáticos

- **`cache: "no-store"`**: cada solicitud vuelve a consultar la API. Ventaja: datos al día (presupuestos o
  héroes que cambie la docente). Costo: cada visita espera a la API y el servidor trabaja en cada petición.
- **Estático**: el HTML se genera en el build y se sirve desde la CDN. Ventaja: instantáneo y barato.
  Costo: si los datos cambian, la página queda vieja hasta el siguiente build (o hasta revalidar).

No añadimos backend propio: el servidor de Next solo consulta la API docente y entrega HTML.

## Estados de carga y error

- `app/loading.tsx` y `app/catalogo/loading.tsx` muestran `role="status"` mientras el servidor espera.
- `app/error.tsx` y `app/catalogo/error.tsx` muestran `role="alert"` con el mensaje y un botón **Reintentar**
  que llama a `retry()` (vuelve a pedir los datos del servidor).
- `app/not-found.tsx` y `app/heroes/[id]/not-found.tsx` cubren rutas y expedientes inexistentes.

## Comprobación

- `curl -s http://localhost:3000/catalogo | grep Voltaria` encuentra el héroe en el HTML inicial (no lo
  pinta JavaScript después).
- `/catalogo?nombre=bita&rol=Control` abre ya filtrado («1 de 18 héroes», Órbita); escribir en el buscador
  actualiza la URL con `serializarFiltros` sin recargar.
