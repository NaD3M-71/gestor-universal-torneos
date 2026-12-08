import { useMemo, useState, type FormEvent } from "react";
import type { SistemaPuntuacion } from "@features/torneos/types/torneo.types";
import type {
  CargarResultadoDTO,
  Enfrentamiento,
} from "../types/enfrentamiento.types";
import {
  crearResultadoSchema,
  mapearFormularioAResultadoDTO,
  type FormularioResultadoInput,
  type ModoCargaResultado,
} from "../validators/enfrentamiento.validator";

// Parámetros que recibe el hook para gestionar un enfrentamiento en el modal
export interface UseFormularioResultadoParams {
  enfrentamiento: Enfrentamiento | null;
  modo: ModoCargaResultado;
  sistemaPuntuacion?: SistemaPuntuacion;
  onGuardar: (
    enfrentamientoId: number,
    payload: CargarResultadoDTO,
  ) => Promise<void> | void;
}

// Estado inicial vacío cuando no hay enfrentamiento seleccionado
const ESTADO_VACIO: FormularioResultadoInput = {
  resultado: "",
  marcadorA: "",
  marcadorB: "",
  comentario: "",
};

// Reconstruye el estado inicial del formulario a partir de un enfrentamiento existente
// (útil cuando el usuario edita un resultado ya cargado previamente).
const estadoInicialDe = (
  enfrentamiento: Enfrentamiento,
  modo: ModoCargaResultado,
): FormularioResultadoInput => {
  let resultado: FormularioResultadoInput["resultado"] = "";

  // En "ida_serie" el campo `resultado` siempre parte vacío porque el avance se define en la vuelta
  if (modo !== "ida_serie") {
    if (
      enfrentamiento.ganadorId !== null &&
      enfrentamiento.ganadorId === enfrentamiento.equipoAId
    ) {
      resultado = "equipoA";
    } else if (
      enfrentamiento.ganadorId !== null &&
      enfrentamiento.ganadorId === enfrentamiento.equipoBId
    ) {
      resultado = "equipoB";
    } else if (
      modo === "puntos" &&
      enfrentamiento.ganadorId === null &&
      (enfrentamiento.resultadoA !== null || enfrentamiento.resultadoB !== null)
    ) {
      // Si es fase de puntos sin ganador y ya tiene marcador cargado, se interpreta como empate previo
      resultado = "empate";
    }
  }

  return {
    resultado,
    marcadorA:
      enfrentamiento.resultadoA !== null
        ? String(enfrentamiento.resultadoA)
        : "",
    marcadorB:
      enfrentamiento.resultadoB !== null
        ? String(enfrentamiento.resultadoB)
        : "",
    comentario: enfrentamiento.comentario ?? "",
  };
};

/**
 * Hook que encapsula el estado, validación Zod y envío del formulario de
 * carga/edición de resultados de un enfrentamiento.
 */
export function useFormularioResultado({
  enfrentamiento,
  modo,
  sistemaPuntuacion,
  onGuardar,
}: UseFormularioResultadoParams) {
  // Inicializa el formulario solo al montar (conviene pasar `key={enfrentamiento?.id}` al modal
  // para reiniciar el estado al cambiar de partido) TO DO CHECK: revisar si conviene reiniciar al cambiar de partido o mantener el estado previo
  const [form, setForm] = useState<FormularioResultadoInput>(() =>
    enfrentamiento ? estadoInicialDe(enfrentamiento, modo) : ESTADO_VACIO,
  );
  const [errores, setErrores] = useState<Record<string, string>>({});

  // Memoriza el contexto de validación según el partido activo, modo y sistema de puntuación
  const contexto = useMemo(() => {
    if (!enfrentamiento) {
      return null;
    }
    return {
      modo,
      equipoAId: enfrentamiento.equipoAId ?? 0,
      equipoBId: enfrentamiento.equipoBId ?? 0,
      sistemaPuntuacion,
    };
  }, [enfrentamiento, modo, sistemaPuntuacion]);

  // Solo se habilita la opción "Empate" en fases por puntos cuando el sistema lo admite
  const permiteEmpate =
    modo === "puntos" && sistemaPuntuacion !== "ganada_perdida";

  const setResultado = (resultado: FormularioResultadoInput["resultado"]) => {
    setForm((prev) => ({ ...prev, resultado }));
  };

  const setMarcadorA = (marcadorA: string) => {
    setForm((prev) => ({ ...prev, marcadorA }));
  };

  const setMarcadorB = (marcadorB: string) => {
    setForm((prev) => ({ ...prev, marcadorB }));
  };

  const setComentario = (comentario: string) => {
    setForm((prev) => ({ ...prev, comentario }));
  };

  // Valida el formulario con Zod; si es válido, limpia errores y delega el guardado a `onGuardar`
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!enfrentamiento || !contexto) {
      return;
    }

    const schema = crearResultadoSchema(contexto);
    const parsed = schema.safeParse(form);

    if (!parsed.success) {
      // Guarda solo el primer mensaje de error por campo para no saturar la UI
      const nuevosErrores: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const campo = String(issue.path[0] ?? "general");
        if (!nuevosErrores[campo]) {
          nuevosErrores[campo] = issue.message;
        }
      }
      setErrores(nuevosErrores);
      return;
    }

    setErrores({});
    const dto = mapearFormularioAResultadoDTO(form, contexto);
    await onGuardar(enfrentamiento.id, dto);
  };

  return {
    form,
    errores,
    permiteEmpate,
    setResultado,
    setMarcadorA,
    setMarcadorB,
    setComentario,
    handleSubmit,
  };
}
