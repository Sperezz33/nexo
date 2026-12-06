import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="pagina">
      <h1>Página no encontrada</h1>
      <p>La ruta que buscas no existe en la Central NEXO.</p>
      <Link href="/">Volver a la campaña</Link>
    </main>
  );
}
