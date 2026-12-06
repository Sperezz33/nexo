"use client";

export default function ErrorCatalogo({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="pagina">
      <h1>Catálogo</h1>
      <div role="alert">
        <p>No se pudo cargar el catálogo.</p>
        <p>{error instanceof Error ? error.message : "Error desconocido"}</p>
      </div>
      <button type="button" onClick={() => retry()}>
        Reintentar
      </button>
    </main>
  );
}
