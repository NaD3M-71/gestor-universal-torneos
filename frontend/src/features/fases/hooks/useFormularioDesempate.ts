import { useMemo, useRef, useState } from "react";
import type {
  EmpateRelevante,
  FilaPosicion,
  ResolverDesempateDTO,
} from "../types/fase.types";
import {
  crearDesempateSchema,
  mapearFormularioADesempateDTO,
} from "../validators/desempate.validator";
import { getErrorMessage } from "@utils/mapBackendFieldErrors";

/**
 * Hook que encapsula el estado y la lógica de interacción para resolver un
 * empate puntual (`EmpateRelevante`) dentro de una fase.
 *
 * Separa el reordenamiento manual, el comentario opcional y la
 * validación Zod del componente visual `TarjetaEmpate`.
 */
export function useFormularioDesempate(
  empate: EmpateRelevante, //el bloque de equipos empatados a ordenar
  onGuardar: (payload: ResolverDesempateDTO) => Promise<void> | void,
) {
  // Inicializa el orden con los IDs tal como vienen en el empate (índice 0 = mejor puesto)
  const [ordenIds, setOrdenIds] = useState<number[]>(() =>
    empate.equipos.map((eq) => eq.equipoId),
  );
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviandoLocal, setEnviandoLocal] = useState(false);
  const enviandoRef = useRef(false);

  // Diccionario rápido por `equipoId` para consultar nombre, diferencia de gol, etc sin buscar en el arreglo en cada render
  const mapaEquipos = useMemo(
    () =>
      new Map<
        number,
        FilaPosicion
      > //asocia cada equipoId con su FilaPosicion completa
      (empate.equipos.map((eq) => [eq.equipoId, eq])),
    [empate.equipos],
  );

  /**
   * Intercambia el equipo en `posicionActual` con su vecino, respetando los límites del arreglo.
   */
  const mover = (posicionActual: number, delta: -1 | 1) => {
    const destino = posicionActual + delta;
    if (destino < 0 || destino >= ordenIds.length) {
      return;
    }
    setError(null);
    setOrdenIds((prev) => {
      const copia = [...prev];
      const temp = copia[posicionActual]!;
      copia[posicionActual] = copia[destino]!;
      copia[destino] = temp;
      return copia;
    });
  };

  /**
   * Valida el orden y comentario con Zod; si pasa, limpia errores locales y delega el envío del DTO a `onGuardar`
   */
  const handleConfirmar = async () => {
    if (enviandoRef.current || enviandoLocal) {
      return;
    }

    //Genera el esquema Zod pasando los IDs esperados del empate
    //para exigir que orden sea una permutación exacta de esos equipos.
    const schema = crearDesempateSchema(
      empate.equipos.map((eq) => eq.equipoId), //
    );
    const parsed = schema.safeParse({ orden: ordenIds, comentario }); //Ejecuta la validación

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Revisá el orden seleccionado.",
      );
      return;
    }

    enviandoRef.current = true;
    setError(null);
    setEnviandoLocal(true);

    try {
      const dto = mapearFormularioADesempateDTO({
        orden: ordenIds,
        comentario,
      });
      await onGuardar(dto);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "No se pudo guardar el orden de desempate. Intentá de nuevo.",
        ),
      );
    } finally {
      enviandoRef.current = false;
      setEnviandoLocal(false);
    }
  };
  return {
    ordenIds,
    mapaEquipos,
    comentario,
    error,
    enviandoLocal,
    setComentario,
    mover,
    handleConfirmar,
  };
}
