# Formatos de intercambio en NEXO

| Formato | Dónde se usa | Cómo se valida | Límites |
| --- | --- | --- | --- |
| JSON | Respuestas de la API (`/catalogo`, `/lugares`, equipos, sesión) y cuerpos de POST/PUT/PATCH | `JSON.parse` solo comprueba la sintaxis. La forma se valida con Zod (`packages/dominio/esquemas.ts`, `validarCatalogo`); un coste `"18"` es JSON válido pero se rechaza | No representa fechas, `Map`, `undefined` ni `NaN`; los números grandes pierden precisión. La API rechaza cuerpos de más de 16 KiB (413) y exige `Content-Type: application/json` (415) |
| URLSearchParams | Filtros compartibles del catálogo (`?nombre=…&rol=…`), `serializarFiltros` y `leerFiltros` en `packages/dominio/filtros.ts` | Todo llega como texto: se lee con `get()`, un parámetro ausente se trata como `""` y el rol solo filtra si coincide con uno existente | Solo pares clave/valor de texto, sin anidación ni tipos; la URL completa tiene un límite práctico de unos 2000 caracteres. No se ponen tokens ni datos personales en la URL |
| FormData | Formulario de equipo (`apps/web/lib/formulario.ts`, paso 20): `nombre` e `integrantes` repetidos | `getAll("integrantes")` devuelve strings; se convierten a número y se valida con `equipoSchema.safeParse` (2 a 4 enteros positivos únicos, nombre de 3 a 60) | Los valores son `string` o `File`; no hay números ni booleanos. Un campo vacío o con letras debe rechazarse, no convertirse en `0` |

Comprobación: `?nombre=Ra%C3%ADz%20%26%20Bruma&rol=Control` se lee como nombre «Raíz & Bruma» y rol «Control» (pruebas del paso 11).
