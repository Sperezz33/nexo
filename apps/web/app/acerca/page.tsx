// Página informativa sin datos remotos: Next.js la genera una sola vez en el build
// (SSG). Contrasta con /catalogo y /, que piden datos frescos con cache "no-store".
export const dynamic = "force-static";

const rutas = [
  { ruta: "/", modo: "Servidor bajo demanda", motivo: "Misiones frescas con cache: no-store" },
  {
    ruta: "/catalogo",
    modo: "Servidor bajo demanda + filtro cliente",
    motivo: "HTML inicial con los héroes",
  },
  { ruta: "/heroes/[id]", modo: "Servidor bajo demanda", motivo: "Funciona al recargar o compartir la URL" },
  { ruta: "/acerca", modo: "Estático (SSG)", motivo: "Contenido fijo, se genera en el build" },
  { ruta: "/equipos", modo: "Cliente", motivo: "Depende del token en memoria" },
];

export default function Acerca() {
  return (
    <main className="pagina">
      <p className="kicker">Arquitectura</p>
      <h1>Cómo se renderiza NEXO</h1>
      <table>
        <thead>
          <tr>
            <th scope="col">Ruta</th>
            <th scope="col">Modo</th>
            <th scope="col">Motivo</th>
          </tr>
        </thead>
        <tbody>
          {rutas.map(fila => (
            <tr key={fila.ruta}>
              <td>{fila.ruta}</td>
              <td>{fila.modo}</td>
              <td>{fila.motivo}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
