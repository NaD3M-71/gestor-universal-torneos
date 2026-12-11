import { describe, expect, it } from "vitest";
import {
  crearDesempateSchema,
  mapearFormularioADesempateDTO,
} from "@features/fases";

describe("desempate.validator", () => {
  it("acepta una permutación exacta de los equipos empatados", () => {
    const schema = crearDesempateSchema([10, 20, 30]);
    const input = { orden: [30, 10, 20], comentario: "  Por goles a favor  " };

    expect(schema.safeParse(input).success).toBe(true);
    expect(mapearFormularioADesempateDTO(input)).toEqual({
      orden: [30, 10, 20],
      comentario: "Por goles a favor",
    });
  });

  it("rechaza equipos faltantes, repetidos o ajenos al empate", () => {
    const schema = crearDesempateSchema([10, 20]);

    expect(schema.safeParse({ orden: [10], comentario: "" }).success).toBe(
      false,
    );
    expect(schema.safeParse({ orden: [10, 10], comentario: "" }).success).toBe(
      false,
    );
    expect(schema.safeParse({ orden: [10, 99], comentario: "" }).success).toBe(
      false,
    );
  });
});
