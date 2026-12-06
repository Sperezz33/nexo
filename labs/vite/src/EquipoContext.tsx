import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { type Accion, equipoReducer } from "../../../packages/dominio/equipoReducer";

type ValorEquipo = { ids: number[]; despachar: Dispatch<Accion> };

const EquipoContext = createContext<ValorEquipo | null>(null);

// Estado LOCAL compartido: los IDs del equipo en formación. Cualquier componente
// dentro del proveedor puede leerlos o despachar acciones sin pasar props por medio.
// El catálogo (estado REMOTO) sigue en useCatalogo y la búsqueda es estado de la vista.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, despachar }}>{children}</EquipoContext.Provider>;
}

export function useEquipo(): ValorEquipo {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
