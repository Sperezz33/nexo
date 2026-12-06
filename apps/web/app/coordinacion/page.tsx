import { FormularioMision } from "../../components/FormularioMision";
import { lugaresValidados } from "../../lib/catalogo";

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador, pero
// la API verifica el permiso: un operador que entre por la URL recibe 403.
export default async function Coordinacion() {
  const lugares = await lugaresValidados();
  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <FormularioMision lugares={lugares} />
    </main>
  );
}
