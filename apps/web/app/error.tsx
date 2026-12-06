"use client";

// Límite de error de la app. retry() vuelve a pedir los datos del servidor y a
// renderizar el segmento; si el fallo era temporal (red, 5xx) la página se recupera.
export default function ErrorApp({ error, retry }: { error: unknown; retry: () => void }) {
  const mensaje = error instanceof Error ? error.message : "Error desconocido";
  return (
    <main className="pagina">
      <div role="alert">
        <h1>No se pudo cargar esta sección</h1>
        <p>{mensaje}</p>
      </div>
      <button type="button" onClick={() => retry()}>
        Reintentar
      </button>
    </main>
  );
}
