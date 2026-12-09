# NEXO · Taller guiado

Base ejecutable del laboratorio Vite. Durante el taller construyes el frontend Next.js y consumes la API docente. La docente proporciona el backend, la autenticación del servidor y la base de datos; no debes implementarlos. Consulta /guias/nexo-api-estudiante.md para usar la API v2.

## Entrega

| Dato                           | Valor                                                             |
| ------------------------------ | ----------------------------------------------------------------- |
| Aplicación en Vercel           | https://nexo-ten-omega.vercel.app ([detalle](docs/despliegue.md)) |
| Repositorio                    | https://github.com/Sperezz33/nexo                                 |
| Commit de entrega (pasos 1–36) | `e448fc3`                                                         |

Los commits posteriores a `e448fc3` solo cambian documentación. Los pasos 30 a 36 (sistema de diseño) están en
`packages/estilos`, con sus capturas en [docs/evidencias.md](docs/evidencias.md).

### Matriz de las 29 evidencias

Detalle en [docs/evidencias.md](docs/evidencias.md).

| Paso | Archivo                               | Símbolo                               | Prueba                                                                             |
| ---: | ------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------- |
|    1 | `docs/instalacion.md`                 | `Instalación reproducible con npm ci` | npm ci en un clon limpio; la CI lo repite en cada push                             |
|    2 | `labs/vite/src/TarjetaHeroe.tsx`      | `TarjetaHeroe`                        | npm run build y revisión en el navegador: el catálogo muestra las tarjetas         |
|    3 | `packages/dominio/estado.ts`          | `EstadoCarga`                         | npm run typecheck; fixture coste-texto muestra «Catálogo inválido» en el navegador |
|    4 | `packages/dominio/filtrar.ts`         | `filtrarHeroes`                       | Revisión en el navegador: «BRUMA» deja solo a Bruma y vacío muestra los 18         |
|    5 | `packages/dominio/resumir.ts`         | `resumirEquipo`                       | npm run typecheck y revisión en el navegador del resumen del equipo                |
|    6 | `packages/dominio/reclutar.ts`        | `reclutar`                            | tests/reclutar.test.ts                                                             |
|    7 | `packages/dominio/etiqueta.ts`        | `etiquetaMision`                      | npm run typecheck y revisión en el navegador del briefing                          |
|    8 | `packages/dominio/cargar.ts`          | `cargarEnParalelo`                    | Revisión en el navegador: cargar, cancelar y reintentar                            |
|    9 | `labs/vite/src/useCatalogo.ts`        | `useCatalogo`                         | Revisión en el navegador: ocultar el catálogo cancela la petición                  |
|   10 | `packages/dominio/equipoReducer.ts`   | `equipoReducer`                       | tests/equipoReducer.test.ts                                                        |
|   11 | `packages/dominio/filtros.ts`         | `serializarFiltros`                   | Revisión en el navegador: «Compartir filtros» abre la misma vista                  |
|   12 | `labs/vite/src/EstadoCatalogo.tsx`    | `EstadoCatalogo`                      | tests/EstadoCatalogo.test.tsx                                                      |
|   13 | `package.json`                        | `scripts`                             | npm run lint, typecheck, test, build y format:check                                |
|   14 | `tests/equipo.contrato.ts`            | `probarReducer`                       | tests/equipo.test.ts                                                               |
|   15 | `apps/web/components/EnlaceHeroe.tsx` | `rutaHeroe`                           | npm run build en apps/web; recarga directa de /heroes/3 y /heroes/999              |
|   16 | `apps/web/lib/catalogoServidor.ts`    | `cargarCatalogoServidor`              | curl de /catalogo trae los héroes en el HTML; npm run build marca las rutas        |
|   17 | `apps/web/lib/servicios.ts`           | `obtenerHeroes`                       | Peticiones a la API v2: página 1, 404 y 401                                        |
|   18 | `apps/web/lib/operaciones.ts`         | `listarEquipos`                       | Revisión en el navegador contra una API simulada local; falta con la API real      |
|   19 | `apps/web/lib/autenticacion.ts`       | `iniciarSesion`                       | Revisión en el navegador contra una API simulada local; falta con la API real      |
|   20 | `apps/web/lib/formulario.ts`          | `leerFormulario`                      | tests/formulario.test.ts                                                           |
|   21 | `apps/web/lib/respuestaEquipo.ts`     | `interpretarEquipo`                   | tests/respuestaEquipo.test.ts                                                      |
|   22 | `apps/web/lib/consultas.ts`           | `consultarMision`                     | npm run build en apps/web y comprobador del paso 22                                |
|   23 | `labs/signals/src/presupuesto.ts`     | `crearPresupuesto`                    | npm run build en labs/signals (CI) y comprobador del paso 23                       |
|   24 | `wasm/potencia.wat`                   | `media`                               | tests/potenciaWasm.test.ts                                                         |
|   25 | `apps/web/lib/cacheCatalogo.ts`       | `crearCacheCatalogo`                  | tests/cacheCatalogo.test.ts                                                        |
|   26 | `packages/dominio/normalizarIds.ts`   | `normalizarIds`                       | tests/normalizarIds.test.ts                                                        |
|   27 | `.github/workflows/ci.yml`            | `verificar`                           | Corrida roja 47721776777 y verde 47721998782; docs/ci.md                           |
|   28 | `scripts/comprobarPublicacion.ts`     | `comprobarPublicacion`                | tests/comprobarPublicacion.test.ts                                                 |
|   29 | `packages/dominio/revisarEntrega.ts`  | `revisarEntrega`                      | tests/revisarEntrega.test.ts y tests/evidencias.test.ts                            |

### Antes de entregar falta

- Probar login, equipos y asignaciones con la API real y una cuenta propia.
- Ejecutar la prueba de recorrido (`tests/e2e/recorrido.spec.ts`).
- Pedir a otra persona que siga este README desde cero, registrar su comentario y una mejora.
- Ensayar la defensa de cinco minutos.

## Inicio

Usa Node 22.12 o superior. Abre esta carpeta en VS Code y ejecuta en su terminal:

```sh
npm install
npm run dev
```

Abre la URL que indica Vite. Debes ver 18 héroes o un error con reintento. Guarda package-lock.json y usa npm ci en las siguientes instalaciones.

## Cada paso

1. Completa el archivo en la guía.
2. Ejecuta sus pruebas cuando estén disponibles.
3. Crea o reemplaza el archivo en la ruta indicada, sin borrar tu trabajo previo.
4. Importa el módulo donde se indica y comprueba el cambio visible.
5. Ejecuta npm run typecheck y npm run build.

Las pruebas del navegador cubren casos de funciones, no sustituyen TypeScript, integración, seguridad ni revisión docente. Los pasos locales requieren pruebas en tu proyecto.

## Estructura final

```text
nexo-taller/
  labs/vite/          Laboratorio inicial, ya ejecutable
  packages/dominio/  Tipos y funciones compartidas
  plantillas/web/    Esqueleto de apps/web: se copia en el paso 15
  apps/web/          Crear con Next.js en el paso 15
  labs/signals/      Crear en el paso 23
  wasm/              Crear en el paso 24
  packages/estilos/  Sistema de tokens, pasos 30 a 36
  tests/             Añadir durante el taller
  docs/              Evidencias y decisiones
```

No crees apps/web ni labs/signals con plantillas antes de ejecutar sus generadores. Después copia los archivos del paso. Los ZIP de avance incluyen un archivo actual y ejercicios aprobados; no sustituyen el repositorio local ni respaldan modificaciones hechas en VS Code.

## API v1 y v2

El laboratorio Vite (pasos 1 a 14) usa el catálogo v1, de solo lectura, con VITE_API_URL en .env. La app Next.js (paso 15 en adelante) usa la v2, con sesión, equipos, asignaciones y GraphQL, configurada con NEXT_PUBLIC_NEXO_API en apps/web/.env.local. Los héroes son los mismos en las dos.

## Cuenta coordinadora

Registra dos cuentas propias. Escribe a la docente desde tu correo institucional con el asunto «NEXO · cuenta coordinadora» y solo el alias de la segunda; nunca la clave. Detalle en /guias/nexo-api-estudiante.md.

## Antes de entregar

- Publica apps/web en Vercel: /guias/nexo-publicar-estudiante.md
- Ejecuta la prueba de recorrido (playwright.config.ts y tests/e2e/recorrido.spec.ts): /guias/nexo-prueba-recorrido.md
- Revisa docs/evidencias-ejemplo.md antes de completar docs/evidencias.md.
- Practica con el simulacro de sustentación de la página del reto.

## Recursos

Catálogo y arte original: https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/catalogo
Uso educativo en el reto NEXO.
Guía: https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo#taller
