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
import { getErrorMessage } from "@utils/mapBackendFieldErrors";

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

const normalizarIdEquipo = (id: unknown): number | null =>
  typeof id === "number" && Number.isInteger(id) && id > 0 ? id : null;

/**
 * Obtiene el ID válido del equipo X priorizando `equipoXId` y cayendo en
 * `equipoX?.id`, ya que el listado de enfrentamientos suele traer el ID dentro
 * del objeto `equipoX`.
 */

export const obtenerIdEquipo = (
  equipo: "A" | "B",
  partido: Enfrentamiento,
): number | null =>
  normalizarIdEquipo(
    partido[`equipo${equipo}Id`] ?? partido[`equipo${equipo}`]?.id ?? null,
  );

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
  const [confirmado, setConfirmado] = useState(false);

  const idEquipoA = enfrentamiento
    ? obtenerIdEquipo("A", enfrentamiento)
    : null;
  const idEquipoB = enfrentamiento
    ? obtenerIdEquipo("B", enfrentamiento)
    : null;

  const nombreA = enfrentamiento
    ? (enfrentamiento.equipoA?.nombre ?? `Equipo #${idEquipoA ?? "-"}`)
    : "";
  const nombreB = enfrentamiento
    ? (enfrentamiento.equipoB?.nombre ?? `Equipo #${idEquipoB ?? "-"}`)
    : "";

  // Memoriza el contexto de validación según el partido activo, modo y sistema de puntuación
  const contexto = useMemo(() => {
    if (!enfrentamiento) {
      return null;
    }
    return {
      modo,
      equipoAId: idEquipoA,
      equipoBId: idEquipoB,
      sistemaPuntuacion,
    };
  }, [enfrentamiento, modo, sistemaPuntuacion]);

  // Solo se habilita la opción "Empate" en fases por puntos cuando el sistema lo admite
  const permiteEmpate =
    modo === "puntos" && sistemaPuntuacion !== "ganada_perdida";

  const tieneMarcador =
    form.marcadorA.trim() !== "" && form.marcadorB.trim() !== "";

  const textoResultado = useMemo(() => {
    if (modo === "ida_serie") {
      return "Marcador de ida (avance pendiente para la vuelta)";
    }
    if (form.resultado === "equipoA") {
      return modo === "eliminacion"
        ? `Avanza: ${nombreA}`
        : `Ganador: ${nombreA}`;
    }
    if (form.resultado === "equipoB") {
      return modo === "eliminacion"
        ? `Avanza: ${nombreB}`
        : `Ganador: ${nombreB}`;
    }
    if (form.resultado === "empate") {
      return "Empate";
    }
    return "Sin seleccionar";
  }, [modo, form.resultado, nombreA, nombreB]);

  const avisoMarcador = useMemo(() => {
    if (!tieneMarcador) {
      return null;
    }
    const numA = Number(form.marcadorA.trim());
    const numB = Number(form.marcadorB.trim());
    if (!Number.isInteger(numA) || !Number.isInteger(numB)) {
      return null;
    }

    if (form.resultado === "empate" && numA !== numB) {
      return `Marcás empate pero el marcador es ${numA} - ${numB}. ¿Es correcto?`;
    }
    if (form.resultado === "equipoA" && numA < numB) {
      return `${nombreB} figura con más puntos que ${nombreA}; ¿es correcto?`;
    }
    if (form.resultado === "equipoB" && numB < numA) {
      return `${nombreA} figura con más puntos que ${nombreB}; ¿es correcto?`;
    }
    return null;
  }, [
    tieneMarcador,
    form.resultado,
    form.marcadorA,
    form.marcadorB,
    nombreA,
    nombreB,
  ]);

  // Si el usuario cambia cualquier campo del formulario, exigimos revisar nuevamente
  // el resumen de confirmación antes de enviar.
  const actualizarCampo = <K extends keyof FormularioResultadoInput>(
    campo: K,
    valor: FormularioResultadoInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setConfirmado(false);
    setErrores((prev) => {
      if (!prev[campo] && !prev.general) {
        return prev;
      }
      const copia = { ...prev };
      delete copia[campo];
      delete copia.general;
      return copia;
    });
  };

  const setResultado = (resultado: FormularioResultadoInput["resultado"]) =>
    actualizarCampo("resultado", resultado);

  const setMarcadorA = (marcadorA: string) =>
    actualizarCampo("marcadorA", marcadorA);

  const setMarcadorB = (marcadorB: string) =>
    actualizarCampo("marcadorB", marcadorB);

  const setComentario = (comentario: string) =>
    actualizarCampo("comentario", comentario);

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

    // Primer clic con datos válidos: muestra/habilita el resumen para revisión final.
    if (!confirmado) {
      setErrores({});
      setConfirmado(true);
      return;
    }

    setErrores({});
    const dto = mapearFormularioAResultadoDTO(form, contexto);
    try {
      await onGuardar(enfrentamiento.id, dto);
    } catch (err) {
      setErrores({
        general: getErrorMessage(err, "Error al intentar cargar el resultado."),
      });
    }
  };

  return {
    form,
    errores,
    confirmado,
    permiteEmpate,
    nombreA,
    nombreB,
    tieneMarcador,
    textoResultado,
    avisoMarcador,
    setResultado,
    setMarcadorA,
    setMarcadorB,
    setComentario,
    handleSubmit,
  };
}
