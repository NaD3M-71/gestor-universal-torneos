import { z } from "zod";
import type { SistemaPuntuacion } from "@features/torneos";
import type { CargarResultadoDTO } from "../types/enfrentamiento.types";

// Modos de carga según el tipo de fase o partido:
// - "puntos": liga o grupos (permite ganador o empate según el sistema de puntuación)
// - "eliminacion": partido único o vuelta definitiva (exige ganador; no permite empate)
// - "ida_serie": primer partido de una serie de ida y vuelta (solo carga marcador; el avance se define en la vuelta)
export type ModoCargaResultado = "puntos" | "eliminacion" | "ida_serie";

// Contexto necesario para aplicar las reglas de negocio adecuadas en la validación y el mapeo
export interface ContextoValidacionResultado {
  modo: ModoCargaResultado;
  equipoAId: number | null;
  equipoBId: number | null;
  sistemaPuntuacion?: SistemaPuntuacion;
}

// Estado crudo del formulario controlado antes de validar o transformar a DTO
export interface FormularioResultadoInput {
  resultado: "equipoA" | "equipoB" | "empate" | "";
  marcadorA: string;
  marcadorB: string;
  comentario: string;
}

const esIdEquipoValido = (id: number | null | undefined): id is number =>
  typeof id === "number" && Number.isInteger(id) && id > 0;

// Convierte un marcador ingresado como texto en entero >= 0, o `undefined` si está vacío.
// Si tiene texto inválido (no entero o negativo), registra un error en Zod sobre el campo correspondiente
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

/**
 * Construye el esquema Zod para validar la carga o edición de un resultado
 * según el `modo` ("puntos", "eliminacion" o "ida_serie") y el `sistemaPuntuacion`.
 */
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
      // Valida formato numérico de ambos marcadores por separado
      const mA = parsearMarcadorOpcional(datos.marcadorA, "marcadorA", ctx);
      const mB = parsearMarcadorOpcional(datos.marcadorB, "marcadorB", ctx);

      // Si se cargó solo uno de los dos marcadores, exige completar ambos o dejar ambos vacíos
      if ((mA === undefined) !== (mB === undefined)) {
        ctx.addIssue({
          code: "custom",
          path: [mA === undefined ? "marcadorA" : "marcadorB"],
          message: "Cargá ambos marcadores o dejá los dos vacíos.",
        });
      }

      // En el partido de ida de una serie no se elige ganador/quien avanza todavía,
      // pero sí es obligatorio ingresar el marcador de la ida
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

      // Para modos "puntos" y "eliminacion", debe haber una opción seleccionada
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

      // Valida restricciones sobre el empate según modo y sistema de puntuación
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
        return;
      }

      // Evita enviar un `ganadorId` inválido (como 0 o null) si el partido no tiene
      // definido correctamente el ID del equipo ganador seleccionado.
      const ganadorId =
        datos.resultado === "equipoA" ? contexto.equipoAId : contexto.equipoBId;

      if (!esIdEquipoValido(ganadorId)) {
        ctx.addIssue({
          code: "custom",
          path: ["resultado"],
          message:
            "El equipo seleccionado no tiene un ID válido para registrar como ganador.",
        });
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

  // Campos comunes opcionales: marcadores (si ambos están presentes) y comentario (si no está vacío)
  const base: CargarResultadoDTO = {
    ...(mA !== undefined && mB !== undefined
      ? { resultadoA: mA, resultadoB: mB }
      : {}),
    ...(comentarioLimpio !== "" ? { comentario: comentarioLimpio } : {}),
  };

  // En ida de serie solo enviamos marcadores y comentario opcional
  if (contexto.modo === "ida_serie") {
    return base;
  }

  // En tabla de puntos, si se eligió empate se envía `empate: true`
  if (datos.resultado === "empate") {
    return { ...base, empate: true };
  }

  const ganadorId =
    datos.resultado === "equipoA" ? contexto.equipoAId : contexto.equipoBId;

  if (!esIdEquipoValido(ganadorId)) {
    throw new Error("El ganador debe ser el ID válido de un equipo.");
  }

  return { ...base, ganadorId };
};
