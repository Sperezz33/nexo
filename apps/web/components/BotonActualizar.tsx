import { actualizarCatalogo } from "../app/acciones";

// Formulario con Server Action: funciona incluso antes de que cargue JavaScript.
export function BotonActualizar() {
  return (
    <form action={actualizarCatalogo} className="fila-formulario">
      <button type="submit">Actualizar catálogo</button>
      <small>Los datos públicos se guardan en caché; pulsa para pedirlos de nuevo a la API.</small>
    </form>
  );
}
