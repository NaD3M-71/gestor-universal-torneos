import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PanelDesempateYCierre } from "@features/fases/components/PanelDesempateYCierre";

describe("PanelDesempateYCierre", () => {
  it("bloquea el cierre y muestra aviso si falla la consulta de empates", () => {
    render(
      <PanelDesempateYCierre
        esFaseActiva={true}
        esEliminacion={false}
        hayPartidosPendientes={false}
        datosEmpates={undefined}
        cargandoEmpates={false}
        errorEmpates={true}
        onResolverDesempate={vi.fn()}
        onCerrarFase={vi.fn()}
      />,
    );

    expect(
      screen.getByText(/no se pudieron verificar los empates de la fase/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cerrar fase/i })).toBeDisabled();
  });

  it("habilita el cierre cuando no hay pendientes ni empates y la consulta respondió bien", () => {
    render(
      <PanelDesempateYCierre
        esFaseActiva={true}
        esEliminacion={false}
        hayPartidosPendientes={false}
        datosEmpates={{ faseId: 1, lineaDeCorte: 2, empates: [] }}
        cargandoEmpates={false}
        errorEmpates={false}
        onResolverDesempate={vi.fn()}
        onCerrarFase={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: /cerrar fase/i })).toBeEnabled();
  });
});
