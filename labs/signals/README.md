# Laboratorio de signals (paso 23)

```sh
cd labs/signals
npm install
npm run dev
```

`src/presupuesto.ts` crea un presupuesto con `@preact/signals-core`: `costes` es un `signal<number[]>`,
`disponible` un `computed` y `añadir`/`retirar` reemplazan el array sin mutarlo. `App.tsx` lee los signals con
`useSignals()` de `@preact/signals-react/runtime`.

## Signals frente al Context del proyecto

|                              | Context + useReducer (apps/web)    | Signals (este laboratorio)                               |
| ---------------------------- | ---------------------------------- | -------------------------------------------------------- |
| Dónde vive el estado         | En un componente proveedor         | En un objeto fuera de React                              |
| Quién se vuelve a renderizar | Todos los consumidores del Context | Solo los componentes que leen ese signal                 |
| Valores derivados            | Se calculan en cada render         | `computed` los memoriza y recalcula al cambiar su fuente |
| Sincronizar otro estado      | Tentación de usar useEffect        | No hace falta: `disponible` siempre está al día          |
| Depuración y pruebas         | React DevTools, reducer puro       | Se prueba sin React; menos herramientas                  |

En la app se mantiene Context + reducer: es el estándar de React y el estado del equipo es pequeño. Signals
compensa cuando muchos componentes leen valores que cambian a menudo.
