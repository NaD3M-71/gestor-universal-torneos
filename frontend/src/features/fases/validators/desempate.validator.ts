import { z } from "zod";
import type { ResolverDesempateDTO } from "../types/fase.types";

export interface FormularioDesempateInput {
  orden: number[];
  comentario: string;
}

export const crearDesempateSchema = (equiposEmpatadosIds: number[]) =>
  z
    .object({
      orden: z.array(z.number().int().positive()),
      comentario: z
        .string()
        .max(250, "El comentario no puede superar los 250 caracteres."),
    })
    .superRefine((datos, ctx) => {
      if (datos.orden.length !== equiposEmpatadosIds.length) {
        ctx.addIssue({
          code: "custom",
          path: ["orden"],
          message: "Debés ordenar a todos los equipos empatados.",
        });
        return;
      }

      const esperados = new Set(equiposEmpatadosIds);
      const recibidos = new Set(datos.orden);

      if (
        recibidos.size !== esperados.size ||
        ![...esperados].every((id) => recibidos.has(id))
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["orden"],
          message:
            "Los equipos ordenados no coinciden con los del empate pendiente.",
        });
      }
    });

/**
 * Convierte los valores validados al DTO que espera
 * `PUT /api/torneos/:torneoId/fases/:faseId/desempate`.
 */
export const mapearFormularioADesempateDTO = (
  datos: FormularioDesempateInput,
): ResolverDesempateDTO => {
  const comentarioLimpio = datos.comentario.trim();
  return {
    orden: datos.orden,
    comentario: comentarioLimpio === "" ? null : comentarioLimpio,
  };
};
