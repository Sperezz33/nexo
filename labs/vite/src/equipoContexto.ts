import { createContext, type Dispatch } from "react";
import type { Accion } from "../../../packages/dominio/equipoReducer";

export type ValorEquipo = { ids: number[]; despachar: Dispatch<Accion> };

// El objeto Context vive en su propio módulo para que EquipoContext.tsx solo exporte
// componentes (Fast Refresh) y useEquipo.ts solo el hook.
export const EquipoContext = createContext<ValorEquipo | null>(null);
