import { z } from "zod";
import type { SistemaPuntuacion } from "@features/torneos";
import type { CargarResultadoDTO } from "../types/enfrentamiento.types";

export type ModoCargaResultado = "puntos" | "eliminacion" | "ida_serie";

export interface ContextoValidacionResultado {
  modo: ModoCargaResultado;
  equipoAId: number;
  equipoBId: number;
  sistemaPuntuacion?: SistemaPuntuacion;
}

export interface FormularioResultadoInput {
  resultado: "equipoA" | "equipoB" | "empate" | "";
  marcadorA: string;
  marcadorB: string;
  comentario: string;
}

const parsearMarcadorOpcional = (
  valor: string,
  campo: "marcadorA" | "marcadorB",
  ctx: z.RefinementCtx,
): number | undefined => {
  const limpio = valor.trim();
  if (limpio === "") {
    return undefined;
  }
  const numero = Number(limpio);
  if (!Number.isInteger(numero) || numero < 0) {
    ctx.addIssue({
      code: "custom",
      path: [campo],
      message: "El marcador debe ser un número entero mayor o igual a 0.",
    });
    return undefined;
  }
  return numero;
};

export const crearResultadoSchema = (contexto: ContextoValidacionResultado) =>
  z
    .object({
      resultado: z.enum(["equipoA", "equipoB", "empate", ""]),
      marcadorA: z.string(),
      marcadorB: z.string(),
      comentario: z
        .string()
        .max(250, "El comentario no puede superar los 250 caracteres."),
    })
    .superRefine((datos, ctx) => {
      const mA = parsearMarcadorOpcional(datos.marcadorA, "marcadorA", ctx);
      const mB = parsearMarcadorOpcional(datos.marcadorB, "marcadorB", ctx);

      if ((mA === undefined) !== (mB === undefined)) {
        ctx.addIssue({
          code: "custom",
          path: [mA === undefined ? "marcadorA" : "marcadorB"],
          message: "Cargá ambos marcadores o dejá los dos vacíos.",
        });
      }

      if (contexto.modo === "ida_serie") {
        if (datos.resultado !== "") {
          ctx.addIssue({
            code: "custom",
            path: ["resultado"],
            message:
              "En el partido de ida solo se carga el marcador; quien avanza se define en la vuelta.",
          });
        }
        if (mA === undefined || mB === undefined) {
          ctx.addIssue({
            code: "custom",
            path: ["marcadorA"],
            message: "En el partido de ida es obligatorio cargar el marcador.",
          });
        }
        return;
      }

      if (datos.resultado === "") {
        ctx.addIssue({
          code: "custom",
          path: ["resultado"],
          message:
            contexto.modo === "eliminacion"
              ? "Seleccioná el equipo que avanza."
              : "Seleccioná un ganador o marcá empate.",
        });
        return;
      }

      if (datos.resultado === "empate") {
        if (contexto.modo === "eliminacion") {
          ctx.addIssue({
            code: "custom",
            path: ["resultado"],
            message: "En eliminación directa no hay empates: elegí un ganador.",
          });
        } else if (contexto.sistemaPuntuacion === "ganada_perdida") {
          ctx.addIssue({
            code: "custom",
            path: ["resultado"],
            message: "Con el sistema ganada/perdida no se permiten empates.",
          });
        }
      }
    });

/**
 * Convierte los valores validados del formulario al DTO que espera
 * `PUT /api/torneos/:torneoId/enfrentamientos/:id/resultado`.
 */
export const mapearFormularioAResultadoDTO = (
  datos: FormularioResultadoInput,
  contexto: ContextoValidacionResultado,
): CargarResultadoDTO => {
  const mA =
    datos.marcadorA.trim() === "" ? undefined : Number(datos.marcadorA.trim());
  const mB =
    datos.marcadorB.trim() === "" ? undefined : Number(datos.marcadorB.trim());
  const comentarioLimpio = datos.comentario.trim();

  const base: CargarResultadoDTO = {
    ...(mA !== undefined && mB !== undefined
      ? { resultadoA: mA, resultadoB: mB }
      : {}),
    ...(comentarioLimpio !== "" ? { comentario: comentarioLimpio } : {}),
  };

  if (contexto.modo === "ida_serie") {
    return base;
  }

  if (datos.resultado === "empate") {
    return { ...base, empate: true };
  }

  const ganadorId =
    datos.resultado === "equipoA" ? contexto.equipoAId : contexto.equipoBId;

  return { ...base, ganadorId };
};
