import Link from "next/link";
import { etiquetaMision, primerRol } from "../../../packages/dominio/etiqueta";
import { catalogoValidado } from "../lib/catalogo";
import { Pendiente } from "../components/Pendiente";

// Campaña: portada y misiones. Componente de servidor: las misiones llegan en el HTML
// inicial (cargarCatalogoServidor con cache "no-store", renderizado bajo demanda).
export default async function Campana() {
  const { misiones } = await catalogoValidado();
  return (
    <main className="pagina">
      <section aria-labelledby="titulo-portada">
        <p className="kicker">Ciudad Nexo / Sector 07</p>
        <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
        <p>Recluta hasta cuatro héroes, cubre los roles que pide cada misión y no pases el presupuesto.</p>
        {misiones[0] && (
          <Link href={`/formacion/${misiones[0].id}`} className="boton-primario">
            Empezar la primera misión
          </Link>
        )}
        <Pendiente pasos={[33]} titulo="Imagen de portada">
          Agrega la imagen de Ciudad Nexo con next/image (prioridad y tamaños declarados).
        </Pendiente>
      </section>

      <section aria-labelledby="titulo-misiones">
        <h2 id="titulo-misiones">Misiones</h2>
        <ul className="rejilla-heroes" aria-label="Misiones">
          {misiones.map(mision => {
            const { nombre, presupuesto } = etiquetaMision(mision);
            return (
              <li key={mision.id} className="tarjeta-mision superficie">
                <h3>{nombre}</h3>
                <p>
                  Presupuesto: {presupuesto} créditos · Objetivo: {mision.objetivo} de potencia
                </p>
                <p>Roles: {mision.rolesRequeridos.join(", ") || primerRol(mision)}</p>
                <Link href={`/formacion/${mision.id}`}>Formar equipo</Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
