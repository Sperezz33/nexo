# Despliegue (paso 28)

Publicado en Vercel el 2026-12-06.

| Dato                         | Valor                                                                     |
| ---------------------------- | ------------------------------------------------------------------------- |
| URL de producción (HTTPS)    | https://nexo-ten-omega.vercel.app                                         |
| Commit del primer despliegue | `efee8eb` (cada push a `main` despliega de nuevo)                         |
| `comprobarPublicacion`       | `{"lista":true,"frontend":200,"api":200}`                                 |
| Rutas directas               | `/catalogo`, `/heroes/3` y `/formacion/1` cargan sin pasar por la portada |
| Login y CRUD en producción   | pendiente (necesita una cuenta propia)                                    |
| Prueba de recorrido          | pendiente                                                                 |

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

## Cómo se publica

El proyecto `nexo` de Vercel está conectado a `Sperezz33/nexo`: cada push a `main` despliega a
producción y cada rama genera una vista previa.

## Comprobar la publicación

```sh
node scripts/verificar.ts https://nexo-ten-omega.vercel.app
```

Debe imprimir `{"lista":true,"frontend":200,"api":200}`. Después, en una ventana privada: abrir y
recargar `/heroes/3` y `/formacion/1`; iniciar sesión, crear un equipo, recargar, volver a entrar,
editarlo y eliminarlo.

## El despliegue depende del check `verificar`

En **Settings → Build and Deployment → Deployment Checks** está exigido el check `verificar` de GitHub
para producción. Cada push a `main` se construye, pero solo se promueve cuando el workflow Calidad
termina en verde; si falla, sigue sirviéndose la versión anterior. Detalle en [`ci.md`](ci.md).

## Rollback

En **Deployments**, elegir la versión anterior que funcionaba → **Instant Rollback**. Desde la
terminal: `npx vercel rollback <url-del-despliegue>`, y para volver a la versión nueva
`npx vercel promote <url-del-despliegue>`.

Ensayo del 2026-12-06, con la URL de producción comprobada después de cada cambio:

| Acción                   | Commit que quedó en producción | Cuánto tardó | `comprobarPublicacion` |
| ------------------------ | ------------------------------ | ------------ | ---------------------- |
| Rollback desde `bf905e2` | `efee8eb`                      | 7 s          | `lista: true`          |
| Promote para restaurar   | `bf905e2`                      | 6 s          | `lista: true`          |
