import React from "react";
import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, act } from "@testing-library/react";
import { useInscripcionEquipo } from "@features/equipos/hooks/useInscripcionEquipo";
import * as equipoService from "@features/equipos/service/equipoService";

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

describe("useInscripcionEquipo", () => {
  it("envía el equipo con integrantes limpios y resetea el formulario", async () => {
    const crearEquipoSpy = vi
      .spyOn(equipoService, "crearEquipo")
      .mockResolvedValue({
        id: 10,
        torneoId: 1,
        nombre: "Tiki Tiki",
        grupo: null,
        integrantes: [
          { id: 1, nombre: "Lionel Scaloni" },
          { id: 2, nombre: "Pablo Aimar" },
        ],
      });

    const { result } = renderHook(
      () => useInscripcionEquipo({ torneoId: 1, cupoAlcanzado: false }),
      { wrapper: createWrapper() },
    );

    await act(async () => {
      result.current.form.setFieldValue("nombre", "  Tiki Tiki  ");
      result.current.form.setFieldValue(
        "integrantesTexto",
        "Lionel Scaloni, , Pablo Aimar  ",
      );
      await result.current.form.handleSubmit();
    });

    expect(crearEquipoSpy).toHaveBeenCalledWith(1, {
      nombre: "Tiki Tiki",
      integrantes: ["Lionel Scaloni", "Pablo Aimar"],
    });
    expect(result.current.form.state.values.nombre).toBe("");
    expect(result.current.form.state.values.integrantesTexto).toBe("");
  });
});
