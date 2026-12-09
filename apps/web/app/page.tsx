import Image from "next/image";
import Link from "next/link";
import { etiquetaMision, primerRol } from "../../../packages/dominio/etiqueta";
import { catalogoValidado } from "../lib/catalogo";
import { API_NEXO } from "../lib/config";
import styles from "./portada.module.css";

// La imagen sale del mismo servidor que la API y pasa por el optimizador de Next.
const PORTADA = new URL("/imagenes/nexo/guardianes.png", API_NEXO).href;

// Campaña: portada y misiones. Componente de servidor: las misiones llegan en el HTML
// inicial (cargarCatalogoServidor con cache "no-store", renderizado bajo demanda).
export default async function Campana() {
  const { misiones } = await catalogoValidado();
  return (
    <main className="pagina">
      <section className={styles.portada} aria-labelledby="titulo-portada">
        {/* Es la imagen LCP de la portada: se precarga y declara cuánto ancho ocupa. */}
        <Image
          src={PORTADA}
          alt="Tres guardianes de Ciudad Nexo en una azotea al anochecer"
          fill
          preload
          sizes="(max-width: 700px) 240vw, (max-width: 1440px) 90vw, 1296px"
          className={styles.imagen}
        />
        <div className={styles.texto}>
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
          <p>Recluta hasta cuatro héroes, cubre los roles que pide cada misión y no pases el presupuesto.</p>
          {misiones[0] && (
            <Link href={`/formacion/${misiones[0].id}`} className="boton-primario">
              Empezar la primera misión
            </Link>
          )}
        </div>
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
