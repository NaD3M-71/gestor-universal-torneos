import { z } from "zod";
import { esPotenciaDeDos } from "../utils/torneoCalculos";

const numeroOpcional = z.custom<number | null>(
  (val) => val === null || (typeof val === "number" && Number.isInteger(val)),
  { message: "Debe ser un número entero." },
);

const cantidadParticipantesSchema = z.custom<number>(
  (val) =>
    typeof val === "number" &&
    !Number.isNaN(val) &&
    Number.isInteger(val) &&
    val >= 2 &&
    val <= 128,
  {
    message: "La cantidad de participantes debe ser un entero entre 2 y 128.",
  },
);

export const crearTorneoSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(1, "El nombre es obligatorio.")
      .max(150, "El nombre no puede superar los 150 caracteres."),
    descripcion: z.string(),
    formato: z.enum([
      "liga_simple",
      "liga_doble",
      "eliminacion_simple",
      "eliminacion_doble",
      "liguilla_eliminacion",
      "grupos_eliminatorias",
    ]),
    sistemaPuntuacion: z.enum([
      "ganada_perdida",
      "futbol_clasico",
      "sistema_alternativo",
    ]),
    fechaInicio: z.string(),
    participantesPorGrupo: numeroOpcional,
    cantidadGrupos: numeroOpcional,
    cantidadParticipantes: cantidadParticipantesSchema,
    lineaDeCorte: numeroOpcional,
    idaYVuelta: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.formato === "grupos_eliminatorias") {
      if (!data.cantidadGrupos) {
        ctx.addIssue({
          code: "custom",
          path: ["cantidadGrupos"],
          message: "Seleccioná la cantidad de grupos.",
        });
      } else if (!esPotenciaDeDos(data.cantidadGrupos)) {
        ctx.addIssue({
          code: "custom",
          path: ["cantidadGrupos"],
          message:
            "La cantidad de grupos debe ser potencia de 2 (2, 4, 8, 16...).",
        });
      }

      if (
        data.participantesPorGrupo !== null &&
        data.participantesPorGrupo < 2
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["participantesPorGrupo"],
          message: "Mínimo 2 participantes por grupo.",
        });
      }

      if (data.lineaDeCorte === null || data.lineaDeCorte < 1) {
        ctx.addIssue({
          code: "custom",
          path: ["lineaDeCorte"],
          message: "La línea de corte es obligatoria (mínimo 1).",
        });
      } else if (!esPotenciaDeDos(data.lineaDeCorte)) {
        ctx.addIssue({
          code: "custom",
          path: ["lineaDeCorte"],
          message:
            "Los clasificados por grupo deben ser potencia de 2 (1, 2, 4...).",
        });
      } else if (
        data.cantidadGrupos &&
        data.lineaDeCorte >
          Math.floor(data.cantidadParticipantes / data.cantidadGrupos)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["lineaDeCorte"],
          message:
            "Los clasificados por grupo no pueden superar los participantes de un grupo.",
        });
      }
    }

    if (data.formato === "liguilla_eliminacion") {
      if (data.lineaDeCorte === null || data.lineaDeCorte < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["lineaDeCorte"],
          message: "La línea de corte es obligatoria y debe ser al menos 2.",
        });
      } else if (data.lineaDeCorte > data.cantidadParticipantes) {
        ctx.addIssue({
          code: "custom",
          path: ["lineaDeCorte"],
          message:
            "Los clasificados no pueden superar la cantidad de participantes.",
        });
      }
    }
  });

export type CrearTorneoForm = z.infer<typeof crearTorneoSchema>;
