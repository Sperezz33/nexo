# Performance web (paso 25)

## 1. Caché del catálogo público

`apps/web/lib/cacheCatalogo.ts` → `crearCacheCatalogo(cargar)`:

- `obtener()` reutiliza el resultado exitoso **y** la petición pendiente: dos lecturas simultáneas hacen una carga.
- `invalidar()` obliga a recargar en la siguiente lectura; una carga pendiente invalidada no pisa la nueva.
- Un error no se guarda: la siguiente llamada reintenta.

`apps/web/lib/catalogo.ts` la usa para `GET /catalogo` y para las tres páginas de `GET /heroes`. Solo guarda
datos **públicos**: en el servidor la caché la comparten todas las sesiones, así que equipos, asignaciones y
sesión nunca pasan por ella. El botón **Actualizar catálogo** (`/catalogo`) es una Server Action que llama a
`invalidarCatalogo()` y `revalidatePath("/", "layout")`.

### Peticiones y tiempos antes / después

Build de producción (`next build && next start -p 3100`). Dos rondas por `/`, `/catalogo`, `/formacion/1`,
`/equipos` y `/coordinacion`; cada petición a la API queda registrada como `[nexo] GET … ms`.

|                     | Peticiones a la API (10 páginas) | Ronda 2: `/` | Ronda 2: `/catalogo` | Ronda 2: `/equipos` |
| ------------------- | -------------------------------- | ------------ | -------------------- | ------------------- |
| Antes (sin caché)   | 14                               | 262 ms       | 565 ms               | 269 ms              |
| Después (con caché) | 4                                | 9 ms         | 9 ms                 | 11 ms               |

`/formacion/[id]` sigue en ~280 ms: el briefing GraphQL (paso 22) no se cachea a propósito.
En desarrollo: dos visitas a `/catalogo` registran una sola ronda de `/heroes?pagina=1..3`; después de pulsar
«Actualizar catálogo» aparece una ronda nueva.

## 2. Imagen LCP

Lighthouse marcó como LCP el retrato de la primera tarjeta: el atlas `agentes.png` de la API pesa
**3 295 757 bytes** y llega con `cache-control: no-cache`. `apps/web/lib/retrato.ts` usa `getImageProps` de
`next/image` para servirlo por el optimizador de Next (`images.remotePatterns` limitado a
`/imagenes/nexo/**` de la API docente, formatos AVIF/WebP). El mismo atlas pasa a **138 930 bytes** (AVIF) y
el recorte con `background-position` no cambia.

## 3. Lighthouse (`/catalogo`, móvil simulado, mismas condiciones, 3 ejecuciones)

`npx lighthouse@12 http://localhost:3100/catalogo --only-categories=performance --chrome-flags="--headless=new"`

| Ejecución                    | Rendimiento | FCP    | LCP       | TBT    | CLS   | TTFB   |
| ---------------------------- | ----------- | ------ | --------- | ------ | ----- | ------ |
| Caché, atlas PNG · 1         | 71          | 776 ms | 18 500 ms | 65 ms  | 0.096 | 171 ms |
| Caché, atlas PNG · 2         | 75          | 761 ms | 18 650 ms | 57 ms  | 0     | 10 ms  |
| Caché, atlas PNG · 3         | 75          | 764 ms | 18 549 ms | 83 ms  | 0     | 12 ms  |
| Caché + atlas optimizado · 1 | 93          | 775 ms | 3 175 ms  | 44 ms  | 0     | 16 ms  |
| Caché + atlas optimizado · 2 | 94          | 766 ms | 2 866 ms  | 116 ms | 0     | 10 ms  |
| Caché + atlas optimizado · 3 | 93          | 763 ms | 3 163 ms  | 56 ms  | 0     | 9 ms   |

La caché mejora el TTFB (el servidor ya no espera a la API); la imagen optimizada es lo que mueve el LCP. La
primera ejecución de cada serie llena la caché (TTFB 171 ms) y por eso se repite tres veces.

## Estrategia de caché por tipo de dato

| Dato                         | Dónde                                     | Cuándo se vuelve a pedir                       |
| ---------------------------- | ----------------------------------------- | ---------------------------------------------- |
| Catálogo y héroes (públicos) | Memoria del servidor (`cacheCatalogo.ts`) | Al pulsar «Actualizar catálogo» o al reiniciar |
| Equipos y asignaciones       | No se guardan (`cache: "no-store"`)       | Al entrar y después de cada cambio             |
| Imágenes de la API           | Optimizador de Next (`/_next/image`)      | Según su propia caché                          |

Los datos privados no pasan por la caché del servidor porque la comparten todas las sesiones.
