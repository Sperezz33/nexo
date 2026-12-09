# Evidencias de NEXO

Cada paso tiene archivo, símbolo y prueba. `tests/evidencias.test.ts` lee este índice, lo revisa con
`revisarEntrega` y comprueba que cada archivo exista. Este archivo no es una calificación.

Las pruebas marcadas como revisión en el navegador son manuales. «Qué aprendí» lo escribe el estudiante
antes de la sustentación.

## Paso 1 · Módulo 3 · Gestores de paquetes

- Archivo: `docs/instalacion.md`
- Símbolo: `Instalación reproducible con npm ci`
- Prueba: npm ci en un clon limpio; la CI lo repite en cada push
- Se usa en: package-lock.json como único lockfile
- Merge: `21a4f4c`
- Qué aprendí:

## Paso 2 · Módulo 4 · Primer proyecto React y Vite

- Archivo: `labs/vite/src/TarjetaHeroe.tsx`
- Símbolo: `TarjetaHeroe`
- Prueba: npm run build y revisión en el navegador: el catálogo muestra las tarjetas
- Se usa en: Catálogo del laboratorio Vite
- Merge: `045f257`
- Qué aprendí:

## Paso 3 · Módulo 3 · TypeScript profundizado

- Archivo: `packages/dominio/estado.ts`
- Símbolo: `EstadoCarga`
- Prueba: npm run typecheck; fixture coste-texto muestra «Catálogo inválido» en el navegador
- Se usa en: Carga del catálogo, con esquemas Zod en packages/dominio/esquemas.ts
- Merge: `9da8d18`
- Qué aprendí:

## Paso 4 · Módulo 3 · Funciones flecha y anónimas

- Archivo: `packages/dominio/filtrar.ts`
- Símbolo: `filtrarHeroes`
- Prueba: Revisión en el navegador: «BRUMA» deja solo a Bruma y vacío muestra los 18
- Se usa en: Buscador de labs/vite/src/Central.tsx
- Merge: `3fd5027`
- Qué aprendí:

## Paso 5 · Módulo 3 · Recorrer arrays y objetos

- Archivo: `packages/dominio/resumir.ts`
- Símbolo: `resumirEquipo`
- Prueba: npm run typecheck y revisión en el navegador del resumen del equipo
- Se usa en: Ficha y resumen del laboratorio
- Merge: `c192a56`
- Qué aprendí:

## Paso 6 · Módulo 3 · Spread y rest

- Archivo: `packages/dominio/reclutar.ts`
- Símbolo: `reclutar`
- Prueba: tests/reclutar.test.ts
- Se usa en: Equipo de hasta cuatro héroes
- Merge: `cc481e1`
- Qué aprendí:

## Paso 7 · Módulo 3 · JavaScript moderno

- Archivo: `packages/dominio/etiqueta.ts`
- Símbolo: `etiquetaMision`
- Prueba: npm run typecheck y revisión en el navegador del briefing
- Se usa en: Misión activa y briefing con import dinámico
- Merge: `5270202`
- Qué aprendí:

## Paso 8 · Módulo 3 · Funciones síncronas y asíncronas

- Archivo: `packages/dominio/cargar.ts`
- Símbolo: `cargarEnParalelo`
- Prueba: Revisión en el navegador: cargar, cancelar y reintentar
- Se usa en: Carga de catálogo y lugares
- Merge: `8eba4fc`
- Qué aprendí:

## Paso 9 · Módulo 4 · Hooks desde cero

- Archivo: `labs/vite/src/useCatalogo.ts`
- Símbolo: `useCatalogo`
- Prueba: Revisión en el navegador: ocultar el catálogo cancela la petición
- Se usa en: labs/vite/src/Central.tsx
- Merge: `dd8e981`
- Qué aprendí:

## Paso 10 · Módulo 5 · Gestión de estado global

- Archivo: `packages/dominio/equipoReducer.ts`
- Símbolo: `equipoReducer`
- Prueba: tests/equipoReducer.test.ts
- Se usa en: EquipoContext del laboratorio y de apps/web
- Merge: `b4e9430`
- Qué aprendí:

## Paso 11 · Módulo 5 · Formatos de intercambio

- Archivo: `packages/dominio/filtros.ts`
- Símbolo: `serializarFiltros`
- Prueba: Revisión en el navegador: «Compartir filtros» abre la misma vista
- Se usa en: Filtros en la URL; comparación en docs/formatos.md
- Merge: `15c7483`
- Qué aprendí:

## Paso 12 · Módulo 4 · Componentes UI modernos

- Archivo: `labs/vite/src/EstadoCatalogo.tsx`
- Símbolo: `EstadoCatalogo`
- Prueba: tests/EstadoCatalogo.test.tsx
- Se usa en: Carga, error, vacío y «Reclutar rápido»
- Merge: `70423fc`
- Tokens (pasos 30 y 31): los primitivos guardan los valores y los semánticos el uso. Los componentes
  solo leen `--color-acento` y los demás semánticos, así que `.tema-formacion` redefine tres variables y
  todo lo que hay dentro pasa a dorado sin duplicar estilos.
- Qué aprendí:

## Paso 13 · Módulo 3 · Tooling y flujo de desarrollo

- Archivo: `package.json`
- Símbolo: `scripts`
- Prueba: npm run lint, typecheck, test, build y format:check
- Se usa en: ESLint, Prettier, TypeScript y Vitest
- Merge: `b23149c`
- Qué aprendí:

## Paso 14 · Módulo 3 · Testing frontend

- Archivo: `tests/equipo.contrato.ts`
- Símbolo: `probarReducer`
- Prueba: tests/equipo.test.ts
- Se usa en: Contrato del reducer del equipo
- Merge: `48ac478`
- Qué aprendí:

## Paso 15 · Módulo 4 · Meta-frameworks

- Archivo: `apps/web/components/EnlaceHeroe.tsx`
- Símbolo: `rutaHeroe`
- Prueba: npm run build en apps/web; recarga directa de /heroes/3 y /heroes/999
- Se usa en: Tarjetas del catálogo en Next.js
- Merge: `fb46047`
- Qué aprendí:

## Paso 16 · Módulo 4 · Arquitecturas de rendering

- Archivo: `apps/web/lib/catalogoServidor.ts`
- Símbolo: `cargarCatalogoServidor`
- Prueba: curl de /catalogo trae los héroes en el HTML; npm run build marca las rutas
- Se usa en: Campaña y formación; docs/rendering.md
- Merge: `945d5ab`
- Qué aprendí:

## Paso 17 · Módulo 5 · Servicios web

- Archivo: `apps/web/lib/servicios.ts`
- Símbolo: `obtenerHeroes`
- Prueba: Peticiones a la API v2: página 1, 404 y 401
- Se usa en: Catálogo, detalle y guardado del equipo
- Merge: `f7c8037`
- Qué aprendí:

## Paso 18 · Módulo 5 · REST API

- Archivo: `apps/web/lib/operaciones.ts`
- Símbolo: `listarEquipos`
- Prueba: Revisión en el navegador contra una API simulada local; falta con la API real
- Se usa en: /equipos (components/MisEquipos.tsx)
- Merge: `b3e9782`
- Qué aprendí:

## Paso 19 · Módulo 5 · Autenticación y autorización

- Archivo: `apps/web/lib/autenticacion.ts`
- Símbolo: `iniciarSesion`
- Prueba: Revisión en el navegador contra una API simulada local; falta con la API real
- Se usa en: /ingresar y context/sesion.tsx
- Merge: `3cf1ecd`
- Qué aprendí:

## Paso 20 · Módulo 5 · Formularios complejos

- Archivo: `apps/web/lib/formulario.ts`
- Símbolo: `leerFormulario`
- Prueba: tests/formulario.test.ts
- Se usa en: PanelEquipo con React Hook Form y Zod
- Merge: `c5f112f`
- Qué aprendí:

## Paso 21 · Módulo 5 · APIs type-safe

- Archivo: `apps/web/lib/respuestaEquipo.ts`
- Símbolo: `interpretarEquipo`
- Prueba: tests/respuestaEquipo.test.ts
- Se usa en: Respuesta de crearEquipo y lista de equipos
- Merge: `8bd1df4`
- Qué aprendí:

## Paso 22 · Módulo 5 · GraphQL

- Archivo: `apps/web/lib/consultas.ts`
- Símbolo: `consultarMision`
- Prueba: npm run build en apps/web y comprobador del paso 22
- Se usa en: Briefing y botón Asignar
- Merge: `f9a44ef`
- Qué aprendí:

## Paso 23 · Módulo 4 · Reactividad y signals

- Archivo: `labs/signals/src/presupuesto.ts`
- Símbolo: `crearPresupuesto`
- Prueba: npm run build en labs/signals (CI) y comprobador del paso 23
- Se usa en: labs/signals/src/App.tsx
- Merge: `c3f6ef7`
- Qué aprendí:

## Paso 24 · Módulo 6 · WebAssembly

- Archivo: `wasm/potencia.wat`
- Símbolo: `media`
- Prueba: tests/potenciaWasm.test.ts
- Se usa en: labs/vite/src/potenciaWasm.ts, con respaldo JavaScript
- Merge: `96c3910`
- Qué aprendí:

## Paso 25 · Módulo 6 · Performance web

- Archivo: `apps/web/lib/cacheCatalogo.ts`
- Símbolo: `crearCacheCatalogo`
- Prueba: tests/cacheCatalogo.test.ts
- Se usa en: Catálogo y botón Actualizar; docs/performance.md
- Merge: `f576cad`
- Qué aprendí:

## Paso 26 · Módulo 6 · Desarrollo asistido por IA

- Archivo: `packages/dominio/normalizarIds.ts`
- Símbolo: `normalizarIds`
- Prueba: tests/normalizarIds.test.ts
- Se usa en: Importar selección; docs/ia.md
- Merge: `d9761a8`
- Qué aprendí:

## Paso 27 · Módulo 6 · CI/CD y DevOps

- Archivo: `.github/workflows/ci.yml`
- Símbolo: `verificar`
- Prueba: Corrida roja 47721776777 y verde 47721998782; docs/ci.md
- Se usa en: Cada push y pull request
- Merge: `ce9a1ed`
- Qué aprendí:

## Paso 28 · Módulo 6 · Despliegue en producción

- Archivo: `scripts/comprobarPublicacion.ts`
- Símbolo: `comprobarPublicacion`
- Prueba: tests/comprobarPublicacion.test.ts
- Se usa en: scripts/verificar.ts; docs/despliegue.md (https://nexo-ten-omega.vercel.app)
- Merge: `7c24998`
- Qué aprendí:

## Paso 29 · Módulo 6 · Profesionalización frontend

- Archivo: `packages/dominio/revisarEntrega.ts`
- Símbolo: `revisarEntrega`
- Prueba: tests/revisarEntrega.test.ts y tests/evidencias.test.ts
- Se usa en: Índice de este archivo
- Merge: rama `paso-29-entrega`
- Qué aprendí:

## Sistema de diseño · Contraste de la paleta

- Prueba: `tests/contraste.test.ts` lee los colores de `packages/estilos` y revisa texto, texto suave y texto
  tenue sobre la superficie, el acento sobre el fondo y el texto sobre el acento (lima y oro).
- Decisión: `--color-borde` (#304243 sobre #0c181a) da 1.71:1. Sirve para separar bloques, pero no basta para
  reconocer el límite de un control, que pide 3:1 (WCAG 1.4.11). Por eso los campos usan
  `--color-borde-fuerte` (#6d897a), que da 4.74:1 sobre el fondo y 4.21:1 sobre la superficie.

## Sistema de diseño · La app junto a la referencia

Pasos 30 a 36: `packages/estilos` (primitivos, escalas, semánticos, base y contraste), importado por el
laboratorio Vite y por `apps/web`. Pruebas: `tests/estilos.test.ts` y `tests/contraste.test.ts`.

| Mi app                              | Referencia NEXO                                |
| ----------------------------------- | ---------------------------------------------- |
| ![Mi app](capturas/campana-app.jpg) | ![Referencia](capturas/campana-referencia.jpg) |

Coinciden el fondo, la tipografía (DM Sans y Space Grotesk), el botón primario y la imagen de portada. La
composición y los textos son propios.

## Reflexión final

Con NEXO aprendí sobre todo a organizar un proyecto grande en el orden correcto: primero el diseño y los datos,
luego la interfaz, después la conexión con la API y al final el rendimiento y la publicación. Tener ese orden me
evitó rehacer cosas.

En código, mejoré mucho con React y Next.js. Entendí mejor cómo partir la interfaz en componentes pequeños y
reutilizarlos, por ejemplo la tarjeta de héroe y la de misión, en vez de repetir código. También aprendí qué se
renderiza en el servidor y qué en el navegador, y por qué los datos públicos se pueden guardar en caché pero los
privados no.

Trabajé con roles: la API distingue operador y coordinador, y mi app muestra cada vista según el rol y responde
bien cuando la API rechaza una acción con 401 o 403. Por último, aprendí a publicar en Vercel con comprobaciones
antes de promover una versión, y a documentar con evidencias lo que hice.

## Prueba de recorrido (Playwright)

`tests/e2e/recorrido.spec.ts` se ejecuta contra la app publicada con una cuenta de operador propia. Adaptación: la
guía de la API pide guardar el token solo en memoria, así que un `page.goto()` después de ingresar borra la
sesión. La prueba original navegaba así, por lo que fallaba en el paso 3. Ahora navega con los enlaces de la app
(«Campaña», «Empezar la primera misión», «Mis equipos»), como lo haría una persona, y no se cambió nada de la app.

También se acotó el localizador del nombre al texto de la lista de equipos, porque ese nombre aparece además en los
desplegables de Asignaciones y Playwright, en modo estricto, rechaza dos coincidencias.
