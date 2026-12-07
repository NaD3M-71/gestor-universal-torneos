import { describe, expect, it } from "vitest";
import {
  crearResultadoSchema,
  mapearFormularioAResultadoDTO,
} from "@features/enfrentamientos";

describe("enfrentamiento.validator", () => {
  it("valida y mapea un partido de liga con ganador y marcador", () => {
    const contexto = {
      modo: "puntos" as const,
      equipoAId: 10,
      equipoBId: 20,
      sistemaPuntuacion: "futbol_clasico" as const,
    };
    const input = {
      resultado: "equipoA" as const,
      marcadorA: "2",
      marcadorB: "1",
      comentario: "  Gran partido  ",
    };

    const parsed = crearResultadoSchema(contexto).safeParse(input);
    expect(parsed.success).toBe(true);

    expect(mapearFormularioAResultadoDTO(input, contexto)).toEqual({
      ganadorId: 10,
      resultadoA: 2,
      resultadoB: 1,
      comentario: "Gran partido",
    });
  });

  it("rechaza empate en sistema ganada_perdida y en eliminación directa", () => {
    const inputEmpate = {
      resultado: "empate" as const,
      marcadorA: "",
      marcadorB: "",
      comentario: "",
    };

    const resPuntos = crearResultadoSchema({
      modo: "puntos",
      equipoAId: 1,
      equipoBId: 2,
      sistemaPuntuacion: "ganada_perdida",
    }).safeParse(inputEmpate);
    expect(resPuntos.success).toBe(false);

    const resEliminacion = crearResultadoSchema({
      modo: "eliminacion",
      equipoAId: 1,
      equipoBId: 2,
    }).safeParse(inputEmpate);
    expect(resEliminacion.success).toBe(false);
  });

  it("exige ambos marcadores y prohíbe ganador/empate en ida de serie", () => {
    const contextoIda = {
      modo: "ida_serie" as const,
      equipoAId: 5,
      equipoBId: 8,
    };

    const sinMarcador = crearResultadoSchema(contextoIda).safeParse({
      resultado: "",
      marcadorA: "1",
      marcadorB: "",
      comentario: "",
    });
    expect(sinMarcador.success).toBe(false);

    const conGanador = crearResultadoSchema(contextoIda).safeParse({
      resultado: "equipoA",
      marcadorA: "1",
      marcadorB: "0",
      comentario: "",
    });
    expect(conGanador.success).toBe(false);

    const valido = {
      resultado: "" as const,
      marcadorA: "1",
      marcadorB: "1",
      comentario: "",
    };
    expect(crearResultadoSchema(contextoIda).safeParse(valido).success).toBe(
      true,
    );
    expect(mapearFormularioAResultadoDTO(valido, contextoIda)).toEqual({
      resultadoA: 1,
      resultadoB: 1,
    });
  });
});
