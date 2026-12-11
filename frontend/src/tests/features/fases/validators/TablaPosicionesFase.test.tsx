import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TablaPosicionesFase } from "@features/fases/components/TablaPosicionesFase";
import type { FilaPosicion } from "@features/fases/types/fase.types";

const filasMock: FilaPosicion[] = [
  {
    posicion: 1,
    equipoId: 1,
    nombre: "Los Leones",
    grupo: null,
    pj: 2,
    pg: 2,
    pe: 0,
    pp: 0,
    aFavor: 4,
    enContra: 1,
    diferencia: 3,
    ventajaDesempate: 0,
    puntos: 6,
  },
];

describe("TablaPosicionesFase", () => {
  it("no muestra leyenda de clasificación cuando lineaDeCorte es 0 o null", () => {
    const { rerender } = render(
      <TablaPosicionesFase filas={filasMock} lineaDeCorte={0} />,
    );

    expect(
      screen.queryByText(/filas resaltadas: clasifican/i),
    ).not.toBeInTheDocument();

    rerender(<TablaPosicionesFase filas={filasMock} lineaDeCorte={null} />);
    expect(
      screen.queryByText(/filas resaltadas: clasifican/i),
    ).not.toBeInTheDocument();
  });
});
