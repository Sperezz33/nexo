# Integración continua (paso 27)

Workflow: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), nombre **Calidad**, job **`verificar`**.

- Se ejecuta en cada `push` y en cada `pull_request`, en `ubuntu-latest` con Node 24.
- Las acciones van fijadas por SHA (`actions/checkout` v7.0.1, `actions/setup-node` v7.2.0) y el token
  solo tiene `contents: read`.
- Cada comando es un step separado y en este orden: `npm ci` → `npm run lint` → `npm run typecheck` →
  `npm test -- --run` → `npm run build`. No hay `if` ni `continue-on-error`: si un step falla, los
  siguientes se omiten y el job queda en rojo.
- Después se verifican `apps/web` (instalar, lint, build de Next con `NEXT_PUBLIC_NEXO_API`) y
  `labs/signals` (instalar, oxlint, build).

## Evidencia: una corrida roja y una verde

| Corrida                                                                   | Commit                              | Resultado                                                                          |
| ------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------- |
| [47721776777](https://github.com/Sperezz33/nexo/actions/runs/47721776777) | `test: prueba fallida a propósito…` | ❌ falla en `npm test -- --run`; `npm run build` y los demás steps quedan omitidos |
| [47721769441](https://github.com/Sperezz33/nexo/actions/runs/47721769441) | `ci: workflow Calidad…`             | ✅ todos los steps en verde                                                        |

La prueba roja (`tests/ciRoja.test.ts`, `expect(1 + 1).toBe(3)`) se agregó a propósito y se retiró en el
commit siguiente, que vuelve a dejar la rama en verde.

## El despliegue depende de los checks

- `main` solo recibe cambios por merge de ramas cuyo último commit tiene el check **Calidad / verificar** en verde.
- Vercel despliega `apps/web` desde `main`. Para que un commit rojo no llegue a producción, en Vercel
  (Settings → Git → _Deployment Checks_) se exige el check `verificar` antes de promover el despliegue
  a producción. Si el check falla, el despliegue queda sin promover y sigue sirviéndose el anterior.
- La protección de rama de `main` puede exigir el mismo check (_Require status checks to pass_), así un
  PR rojo no se puede fusionar.
