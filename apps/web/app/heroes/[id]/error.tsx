"use client";

import Link from "next/link";

export default function ErrorHeroe({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <div role="alert">
        <h1>No se pudo cargar el expediente</h1>
        <p>{error instanceof Error ? error.message : "Error desconocido"}</p>
      </div>
      <button type="button" onClick={() => retry()}>
        Reintentar
      </button>
    </main>
  );
}
