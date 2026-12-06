import type { Mision } from "../../../packages/dominio/tipos";
import { primerRol } from "../../../packages/dominio/etiqueta";

// Se carga con import() dinámico desde App: no forma parte del bundle inicial.
export default function BriefingMision({ mision }: { mision: Mision }) {
  const { objetivo, presupuesto, rolesRequeridos } = mision;
  return (
    <dl className="briefing">
      <div>
        <dt>Objetivo de potencia</dt>
        <dd>{objetivo}</dd>
      </div>
      <div>
        <dt>Presupuesto</dt>
        <dd>{presupuesto} créditos</dd>
      </div>
      <div>
        <dt>Roles requeridos</dt>
        <dd>{rolesRequeridos.join(", ")}</dd>
      </div>
      <div>
        <dt>Rol prioritario</dt>
        <dd>{primerRol(mision)}</dd>
      </div>
    </dl>
  );
}
