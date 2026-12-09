import { describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useFormularioDesempate } from "@features/fases/hooks/useFormularioDesempate";
import type {
  EmpateRelevante,
  FilaPosicion,
} from "@features/fases/types/fase.types";

const crearFila = (equipoId: number, nombre: string): FilaPosicion => ({
  posicion: 1,
  equipoId,
  nombre,
  grupo: 1,
  pj: 3,
  pg: 1,
  pe: 1,
  pp: 1,
  aFavor: 4,
  enContra: 4,
  diferencia: 0,
  ventajaDesempate: 0,
  puntos: 4,
});

const empateMock: EmpateRelevante = {
  grupo: 1,
  desdePosicion: 1,
  hastaPosicion: 2,
  puntos: 4,
  equipos: [crearFila(10, "Alfa"), crearFila(20, "Beta")],
  directos: [],
};

describe("useFormularioDesempate", () => {
  it("permite reordenar equipos y envía el DTO limpio al confirmar", async () => {
    const onGuardar = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useFormularioDesempate(empateMock, onGuardar),
    );

    act(() => {
      result.current.mover(1, -1);
      result.current.setComentario("  Criterio manual  ");
    });

    expect(result.current.ordenIds).toEqual([20, 10]);

    await act(async () => {
      await result.current.handleConfirmar();
    });

    expect(onGuardar).toHaveBeenCalledTimes(1);
    expect(onGuardar).toHaveBeenCalledWith({
      orden: [20, 10],
      comentario: "Criterio manual",
    });
    expect(result.current.error).toBeNull();
  });

  it("evita envíos duplicados mientras está en curso y captura el error si onGuardar falla", async () => {
    let resolverPromesa!: () => void;
    const promesaPendiente = new Promise<void>((resolve) => {
      resolverPromesa = resolve;
    });
    const onGuardar = vi.fn(() => promesaPendiente);

    const { result } = renderHook(() =>
      useFormularioDesempate(empateMock, onGuardar),
    );

    await act(async () => {
      void result.current.handleConfirmar();
      void result.current.handleConfirmar();
    });

    expect(onGuardar).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolverPromesa();
      await promesaPendiente;
    });

    const onGuardarError = vi
      .fn()
      .mockRejectedValue(new Error("Fallo de red al guardar desempate"));
    const { result: resultError } = renderHook(() =>
      useFormularioDesempate(empateMock, onGuardarError),
    );

    await act(async () => {
      await resultError.current.handleConfirmar();
    });

    expect(resultError.current.error).toMatch(
      /fallo de red al guardar desempate/i,
    );
  });
});
