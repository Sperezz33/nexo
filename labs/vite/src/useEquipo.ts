import { useContext } from "react";
import { EquipoContext, type ValorEquipo } from "./equipoContexto";

export function useEquipo(): ValorEquipo {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
