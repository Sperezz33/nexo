// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { EstadoCatalogo } from "../labs/vite/src/EstadoCatalogo";

afterEach(cleanup);

describe("EstadoCatalogo", () => {
  test("carga: anuncia la espera con role=status", () => {
    render(<EstadoCatalogo estado="cargando" heroes={[]} onReintentar={vi.fn()} onSeleccionar={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("Buscando héroes");
  });

  test("error: muestra el mensaje y Reintentar llama al callback", () => {
    const onReintentar = vi.fn();
    render(
      <EstadoCatalogo
        estado="error"
        heroes={[]}
        error="Servidor ocupado"
        onReintentar={onReintentar}
        onSeleccionar={vi.fn()}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Servidor ocupado");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onReintentar).toHaveBeenCalledOnce();
  });

  test("vacío: muestra «Sin héroes»", () => {
    render(<EstadoCatalogo estado="listo" heroes={[]} onReintentar={vi.fn()} onSeleccionar={vi.fn()} />);
    expect(screen.getByText("Sin héroes")).toBeInTheDocument();
  });

  test("lista: un botón por héroe que entrega su id", () => {
    const onSeleccionar = vi.fn();
    const heroes = Object.freeze([
      { id: 37, nombre: "Raíz" },
      { id: 91, nombre: "Lumbre" },
    ]) as { id: number; nombre: string }[];
    render(
      <EstadoCatalogo estado="listo" heroes={heroes} onReintentar={vi.fn()} onSeleccionar={onSeleccionar} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Lumbre" }));
    expect(onSeleccionar).toHaveBeenCalledWith(91);
  });
});
