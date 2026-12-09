# NEXO · Taller guiado

Base ejecutable del laboratorio Vite. Durante el taller construyes el frontend Next.js y consumes la API docente. La docente proporciona el backend, la autenticación del servidor y la base de datos; no debes implementarlos. Consulta https://frontend-ucaldas-yanethm.fly.dev/guias/nexo-api-estudiante.md para usar la API v2.

## Inicio

Necesitas Node 22.12 o superior. Desde la carpeta del repositorio:

1. `npm ci` instala las dependencias (la primera vez también sirve `npm install`). Si tienes `npm run dev` abierto, ciérralo antes: en Windows puede bloquear archivos de `node_modules` y la instalación falla por permisos.
2. `cp .env.example .env` es opcional. Solo fija `VITE_API_URL` (la API v1 del laboratorio); sin el archivo usa esa misma URL por defecto.
3. `npm run dev` abre el laboratorio Vite en http://localhost:5173. Debes ver 18 héroes o un error con botón de reintento.
4. `npm test` debe terminar con 68 pruebas aprobadas.
5. `npm run lint && npm run build` deben terminar sin errores.

### La app Next.js (`apps/web`)

La app publicada vive en `apps/web` y usa la API v2:

```sh
cd apps/web
cp .env.example .env.local   # NEXT_PUBLIC_NEXO_API apunta a la API v2
npm install
npm run dev                  # http://localhost:3000
```

`npm run build` y `npm start` generan y sirven la versión de producción. Su prueba de recorrido (`tests/e2e/recorrido.spec.ts`) necesita una cuenta propia; está explicada en [la guía de la prueba](https://frontend-ucaldas-yanethm.fly.dev/guias/nexo-prueba-recorrido.md).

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

- Ejecutar la prueba de recorrido (`tests/e2e/recorrido.spec.ts`) con una cuenta propia.
- Ensayar la defensa de cinco minutos.

Ya hecho: login, equipos, asignaciones y el 403 de coordinación probados a mano en la app publicada; el README
seguido desde cero en una copia limpia (ver abajo).

### Revisión del README

Una copia limpia del repositorio se siguió paso a paso. Instalación, `npm run dev`, `typecheck`, `lint`, `build`
y las 68 pruebas pasaron. Comentarios: faltaba cómo correr `apps/web`, cómo crear `.env`, y la matriz de
evidencias estaba antes de las instrucciones; `npm ci` falla en Windows si `npm run dev` sigue abierto.
Mejora aplicada: «Inicio» pasó al principio como lista numerada, con `apps/web` y esa advertencia.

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
  apps/web/          App Next.js (paso 15 en adelante)
  labs/signals/      Pasos 23 en adelante
  wasm/              Paso 24
  packages/estilos/  Sistema de tokens, pasos 30 a 36
  tests/             Añadir durante el taller
  docs/              Evidencias y decisiones
```

No crees apps/web ni labs/signals con plantillas antes de ejecutar sus generadores. Después copia los archivos del paso. Los ZIP de avance incluyen un archivo actual y ejercicios aprobados; no sustituyen el repositorio local ni respaldan modificaciones hechas en VS Code.

## API v1 y v2

El laboratorio Vite (pasos 1 a 14) usa el catálogo v1, de solo lectura, con VITE_API_URL en .env. La app Next.js (paso 15 en adelante) usa la v2, con sesión, equipos, asignaciones y GraphQL, configurada con NEXT_PUBLIC_NEXO_API en apps/web/.env.local. Los héroes son los mismos en las dos.

## Cuenta coordinadora

Registra dos cuentas propias. Escribe a la docente desde tu correo institucional con el asunto «NEXO · cuenta coordinadora» y solo el alias de la segunda; nunca la clave. Detalle en https://frontend-ucaldas-yanethm.fly.dev/guias/nexo-api-estudiante.md.

## Antes de entregar

- Publica apps/web en Vercel: https://frontend-ucaldas-yanethm.fly.dev/guias/nexo-publicar-estudiante.md
- Ejecuta la prueba de recorrido (playwright.config.ts y tests/e2e/recorrido.spec.ts): https://frontend-ucaldas-yanethm.fly.dev/guias/nexo-prueba-recorrido.md
- Revisa docs/evidencias-ejemplo.md antes de completar docs/evidencias.md.
- Practica con el simulacro de sustentación de la página del reto.

## Recursos

Catálogo y arte original: https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/catalogo
Uso educativo en el reto NEXO.
Guía: https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo#taller
