import { describe, expect, test } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import { resumirEquipo } from "../packages/dominio/resumir";
import { probarReducer } from "./equipo.contrato";
import type { Heroe } from "../packages/dominio/tipos";

type Reductor = Parameters<typeof probarReducer>[0];
const correcto: Reductor = (estado, accion) =>
  equipoReducer(estado, accion as Parameters<typeof equipoReducer>[1]);

describe("contrato del reducer del equipo", () => {
  test("equipoReducer del paso 10 cumple el contrato", () => {
    expect(probarReducer(correcto)).toBe(true);
  });

  // Versiones con errores: el contrato debe distinguirlas de la correcta.
  const defectuosos: Record<string, Reductor> = {
    "admite duplicados": (e, a) => (a.tipo === "añadir" ? [...e, a.id!] : correcto(e, a)),
    "admite un quinto": (e, a) =>
      a.tipo === "añadir" && !e.includes(a.id!) ? [...e, a.id!] : correcto(e, a),
    "muta el array": (e, a) => {
      if (a.tipo === "añadir" && !e.includes(a.id!) && e.length < 4) {
        e.push(a.id!);
        return e;
      }
      return correcto(e, a);
    },
    "no retira": (e, a) => (a.tipo === "retirar" ? e : correcto(e, a)),
    "no vacía": (e, a) => (a.tipo === "vaciar" ? e : correcto(e, a)),
    lanza: () => {
      throw new Error("roto");
    },
  };

  test.each(Object.entries(defectuosos))("detecta un reducer que %s", (_nombre, reducer) => {
    expect(probarReducer(reducer)).toBe(false);
  });
});

describe("reglas del equipo", () => {
  const heroe = (id: number, rol: string, coste: number, stats: number): Heroe => ({
    id,
    nombre: `H${id}`,
    rol,
    coste,
    fuerza: stats,
    inteligencia: stats,
    velocidad: stats,
  });

  test("potencia redondea la suma de medias solo al final", () => {
    const equipo = [
      heroe(1, "Vanguardia", 20, 60),
      { ...heroe(2, "Control", 30, 0), fuerza: 61, inteligencia: 61, velocidad: 60 },
    ];
    // 60 + 60.666… = 120.666… → se redondea una sola vez al final: 121.
    expect(resumirEquipo(equipo).potencia).toBe(121);
    expect(resumirEquipo(equipo).coste).toBe(50);
    expect(resumirEquipo(equipo).roles.sort()).toEqual(["Control", "Vanguardia"]);
  });
});
