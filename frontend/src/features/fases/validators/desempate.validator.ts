import { z } from "zod";
import type { ResolverDesempateDTO } from "../types/fase.types";

/**
 * Datos crudos que maneja el formulario de desempate antes de validar o enviar.
 * `orden` guarda los IDs de equipos en el orden elegido (de mejor a peor puesto).
 */
export interface FormularioDesempateInput {
  orden: number[];
  comentario: string;
}

/**
 * Construye el esquema Zod para validar un desempate manual sobre un grupo de
 * equipos empatados.
 *
 * ¿Por qué depende de `equiposEmpatadosIds`? Porque el organizador no puede
 * omitir equipos, duplicar alguno ni meter uno ajeno al empate: el arreglo
 * `orden` debe ser una permutación exacta de los equipos involucrados.
 */
export const crearDesempateSchema = (equiposEmpatadosIds: number[]) =>
  z
    .object({
      orden: z.array(z.number().int().positive()),
      comentario: z
        .string()
        .max(250, "El comentario no puede superar los 250 caracteres."),
    })
    .superRefine((datos, ctx) => {
      // Verifica que se hayan posicionado todos los equipos del empate.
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

      // Evita duplicados (un set más chico) o IDs distintos a los que empataron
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
