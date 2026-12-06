import { useReducer, type ReactNode } from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import { EquipoContext } from "./equipoContexto";

// Estado LOCAL compartido: los IDs del equipo en formación. Cualquier componente
// dentro del proveedor puede leerlos o despachar acciones sin pasar props por medio.
// El catálogo (estado REMOTO) sigue en useCatalogo y la búsqueda es estado de la vista.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, despachar }}>{children}</EquipoContext.Provider>;
}
