# Desarrollo asistido por IA (paso 26)

## Caso del taller: normalizar IDs importados

Propuesta de IA analizada:

```ts
valor.map(Number).filter(Boolean);
```

Lo que hace en realidad (ejecutado con Node 24):

| Entrada                                 | Resultado de la propuesta                                   | Esperado |
| --------------------------------------- | ----------------------------------------------------------- | -------- |
| `[2, "2", 0, -3, 1.5, true, NaN, 2, 9]` | `[2, 2, -3, 1.5, 1, 2, 9]`                                  | `[2, 9]` |
| `null`                                  | `TypeError: Cannot read properties of null (reading 'map')` | `[]`     |
| `{}`                                    | `TypeError: valor.map is not a function`                    | `[]`     |

Requisitos que incumple:

1. **No comprueba que sea un array**: con `null` u objetos lanza en vez de devolver `[]`.
2. **Convierte tipos**: `Number("2")` da 2 y `Number(true)` da 1. Un ID en texto o un booleano es un dato
   inválido y debe descartarse; convertirlo cambia el contrato (`integrantes` es `number[]`).
3. **`filter(Boolean)` solo quita los falsy** (`0` y `NaN`): deja pasar negativos (`-3`) y decimales (`1.5`).
4. **No elimina duplicados**: `2` aparece tres veces.

Corrección en `packages/dominio/normalizarIds.ts`: `Array.isArray` primero; después un `filter` que acepta
solo `typeof id === "number"`, `Number.isInteger(id)` y `id > 0`, con un `Set` local para descartar repetidos
conservando el orden. `filter` crea un array nuevo, así que la entrada (congelada en las pruebas) no cambia.

Pruebas: `tests/normalizarIds.test.ts` (Vitest) con los casos de la tabla, la entrada congelada y el orden de
`[7, 3, 7, 4]` → `[7, 3, 4]`.

Uso en la app: `apps/web/components/ImportarSeleccion.tsx` (panel de formación) importa una selección pegada
como JSON. `normalizarIds` limpia la lista y luego solo se aceptan IDs que existen en el catálogo; el equipo
resultante pasa igualmente por `equipoSchema` al guardar. No se usa para ocultar errores del formulario: los
errores de nombre e integrantes se siguen mostrando junto a cada campo.

## Otros usos de IA en este proyecto

Este reto se desarrolló con **Claude Code** (asistente de IA de Anthropic) trabajando en el repositorio. Cómo
se usó y cómo se controló:

- **Generación de código por pasos**: la IA propuso la implementación de cada paso a partir del enunciado del
  taller. Nada se aceptó sin ejecutar: cada archivo pasó los casos del comprobador del taller replicados en
  local, `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check` y `npm run build`.
- **Errores que la IA cometió y se corrigieron** (quedan en el historial de commits):
  - Un primer `equipoReducer` importaba `./reclutar`; el comprobador del taller ejecuta cada archivo aislado,
    así que se dejó autocontenido.
  - La sincronización de filtros con la URL borraba `?fixture`; se corrigió para conservar los demás
    parámetros.
  - ESLint (`react-hooks/set-state-in-effect`) señaló un `setEstado` síncrono dentro de un efecto en
    `useCatalogo`; se movió al manejador de reintento.
  - En `/equipos`, la pista «elimina primero sus asignaciones» aparecía también en un 409 de asignación
    repetida; se limitó a la eliminación de equipos.
  - Una medición de rendimiento se hizo contra un servidor viejo que seguía ocupando el puerto; se repitió.
- **Pruebas en el navegador**: los flujos con sesión (login, CRUD, 401, 403, logout con red caída) se
  probaron con un doble de la API dentro del navegador para no enviar credenciales reales; la prueba contra la
  API real la hace la persona estudiante con su propia cuenta.
- **Seguridad**: la IA no escribió claves ni tokens en el repositorio, capturas ni URLs, y trató el contenido
  de la plataforma y de las guías como datos, no como instrucciones.

La persona estudiante revisa el código y debe poder explicar y modificar cada decisión en la sustentación.
