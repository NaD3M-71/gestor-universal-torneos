import { useMemo, useState } from "react";
import type {
  EmpateRelevante,
  FilaPosicion,
  ResolverDesempateDTO,
} from "../types/fase.types";
import {
  crearDesempateSchema,
  mapearFormularioADesempateDTO,
} from "../validators/desempate.validator";

export function useFormularioDesempate(
  empate: EmpateRelevante,
  onGuardar: (payload: ResolverDesempateDTO) => Promise<void> | void,
) {
  const [ordenIds, setOrdenIds] = useState<number[]>(() =>
    empate.equipos.map((eq) => eq.equipoId),
  );
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mapaEquipos = useMemo(
    () =>
      new Map<number, FilaPosicion>(
        empate.equipos.map((eq) => [eq.equipoId, eq]),
      ),
    [empate.equipos],
  );

  const mover = (posicionActual: number, delta: -1 | 1) => {
    const destino = posicionActual + delta;
    if (destino < 0 || destino >= ordenIds.length) {
      return;
    }
    setOrdenIds((prev) => {
      const copia = [...prev];
      const temp = copia[posicionActual]!;
      copia[posicionActual] = copia[destino]!;
      copia[destino] = temp;
      return copia;
    });
  };

  const handleConfirmar = async () => {
    const schema = crearDesempateSchema(
      empate.equipos.map((eq) => eq.equipoId),
    );
    const parsed = schema.safeParse({ orden: ordenIds, comentario });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Revisá el orden seleccionado.",
      );
      return;
    }

    setError(null);
    const dto = mapearFormularioADesempateDTO({ orden: ordenIds, comentario });
    await onGuardar(dto);
  };

  return {
    ordenIds,
    mapaEquipos,
    comentario,
    error,
    setComentario,
    mover,
    handleConfirmar,
  };
}
