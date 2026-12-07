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

export interface UseFormularioResultadoParams {
  enfrentamiento: Enfrentamiento | null;
  modo: ModoCargaResultado;
  sistemaPuntuacion?: SistemaPuntuacion;
  onGuardar: (
    enfrentamientoId: number,
    payload: CargarResultadoDTO,
  ) => Promise<void> | void;
}

const ESTADO_VACIO: FormularioResultadoInput = {
  resultado: "",
  marcadorA: "",
  marcadorB: "",
  comentario: "",
};

const estadoInicialDe = (
  enfrentamiento: Enfrentamiento,
  modo: ModoCargaResultado,
): FormularioResultadoInput => {
  let resultado: FormularioResultadoInput["resultado"] = "";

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

export function useFormularioResultado({
  enfrentamiento,
  modo,
  sistemaPuntuacion,
  onGuardar,
}: UseFormularioResultadoParams) {
  const [form, setForm] = useState<FormularioResultadoInput>(() =>
    enfrentamiento ? estadoInicialDe(enfrentamiento, modo) : ESTADO_VACIO,
  );
  const [errores, setErrores] = useState<Record<string, string>>({});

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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!enfrentamiento || !contexto) {
      return;
    }

    const schema = crearResultadoSchema(contexto);
    const parsed = schema.safeParse(form);

    if (!parsed.success) {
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
