# Despliegue (paso 28)

**Estado: pendiente de publicar.** Falta iniciar sesión en Vercel. Las filas marcadas como
«pendiente» se completan después de publicar.

| Dato                         | Valor     |
| ---------------------------- | --------- |
| URL de producción (HTTPS)    | pendiente |
| Commit desplegado            | pendiente |
| `comprobarPublicacion`       | pendiente |
| Prueba de recorrido          | pendiente |
| Login, CRUD y rutas directas | pendiente |

Solo se publica `apps/web`. La API, la base de datos y la autenticación son de la docente.

## Configuración en Vercel

- **Root Directory:** `apps/web` (framework Next.js).
- **Include files outside the root directory in the Build Step:** activado. La app importa
  `packages/dominio`, que está fuera de `apps/web`.
- **Install Command:** `npm install --prefix ../.. && npm install`, ya fijado en
  [`apps/web/vercel.json`](../apps/web/vercel.json). Instala primero la raíz (`zod`, que usa
  `packages/`) y después `apps/web`.
- **Variable:** `NEXT_PUBLIC_NEXO_API` = `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`.
  Es una URL pública. No se configuran tokens ni claves.

El Install Command y el build se ensayaron en un clon limpio del repositorio y terminaron sin errores.

## Publicar

Opción A, desde el panel: **Add New → Project**, importar `Sperezz33/nexo` y aplicar la configuración
anterior. Cada push a `main` despliega.

Opción B, desde la terminal, en la raíz del repositorio:

```sh
npx vercel login
npx vercel link
npx vercel --prod
```

## Comprobar la publicación

```sh
node scripts/verificar.ts https://URL-DE-VERCEL
```

Debe imprimir `{"lista":true,"frontend":200,"api":200}`. Después, en una ventana privada: abrir y
recargar `/heroes/3` y `/formacion/1`; iniciar sesión, crear un equipo, recargar, volver a entrar,
editarlo y eliminarlo.

## El despliegue depende del check `verificar`

En **Settings → Git → Deployment Checks** se exige el check `verificar` del workflow Calidad antes de
promover a producción. Si falla, sigue sirviéndose la versión anterior. Detalle en [`ci.md`](ci.md).

## Rollback

En **Deployments**, elegir la versión anterior que funcionaba → **Promote to Production** (o
**Instant Rollback**).

Ensayo: **pendiente** (necesita dos despliegues publicados).

| Fecha     | Commit al que se volvió | Cuánto tardó |
| --------- | ----------------------- | ------------ |
| pendiente | pendiente               | pendiente    |
