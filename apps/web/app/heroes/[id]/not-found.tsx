import Link from "next/link";

export default function HeroeNoEncontrado() {
  return (
    <main className="pagina">
      <h1>Héroe no encontrado</h1>
      <p>Ese expediente no existe en el registro de NEXO.</p>
      <Link href="/catalogo">Volver al catálogo</Link>
    </main>
  );
}
