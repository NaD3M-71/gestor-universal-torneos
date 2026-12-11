import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { useGestionTorneo } from "@features/torneos";
import * as torneoQueries from "@features/torneos/hooks/useTorneoQueries";
import * as faseQueries from "@features/fases/hooks/useFaseQueries";
import * as enfrentamientoQueries from "@features/enfrentamientos/hooks/useEnfrentamientoQueries";

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("useGestionTorneo - hayPartidosPendientes", () => {
  beforeEach(() => {
    vi.restoreAllMocks();

    vi.spyOn(torneoQueries, "useTorneoDetalleQuery").mockReturnValue({
      data: {
        id: 1,
        nombre: "Torneo Prueba",
        estado: "en_curso",
        fases: [{ id: 10, orden: 1, tipo: "liga", estado: "activa" }],
      },
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof torneoQueries.useTorneoDetalleQuery>);

    vi.spyOn(faseQueries, "usePosicionesFaseQuery").mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof faseQueries.usePosicionesFaseQuery>);

    vi.spyOn(faseQueries, "useBracketFaseQuery").mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof faseQueries.useBracketFaseQuery>);

    vi.spyOn(faseQueries, "useEmpatesFaseQuery").mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof faseQueries.useEmpatesFaseQuery>);
  });

  it("mantiene hayPartidosPendientes en true mientras carga o falla la consulta de enfrentamientos", () => {
    vi.spyOn(enfrentamientoQueries, "useEnfrentamientosQuery").mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as unknown as ReturnType<
      typeof enfrentamientoQueries.useEnfrentamientosQuery
    >);

    const { result, rerender } = renderHook(() => useGestionTorneo(1), {
      wrapper: createWrapper(),
    });

    expect(result.current.hayPartidosPendientes).toBe(true);

    vi.spyOn(enfrentamientoQueries, "useEnfrentamientosQuery").mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    } as unknown as ReturnType<
      typeof enfrentamientoQueries.useEnfrentamientosQuery
    >);

    rerender();
    expect(result.current.hayPartidosPendientes).toBe(true);
  });

  it("pasa a false cuando los enfrentamientos cargaron y todos tienen resultado", () => {
    vi.spyOn(enfrentamientoQueries, "useEnfrentamientosQuery").mockReturnValue({
      data: {
        faseId: 10,
        enfrentamientos: [
          {
            id: 1,
            ganadorId: 101,
            resultadoA: 2,
            resultadoB: 0,
            equipoA: { id: 101, nombre: "A" },
            equipoB: { id: 102, nombre: "B" },
          },
        ],
      },
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<
      typeof enfrentamientoQueries.useEnfrentamientosQuery
    >);

    const { result } = renderHook(() => useGestionTorneo(1), {
      wrapper: createWrapper(),
    });

    expect(result.current.hayPartidosPendientes).toBe(false);
  });
});
