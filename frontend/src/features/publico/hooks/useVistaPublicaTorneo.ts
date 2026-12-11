import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { obtenerVistaPublicaTorneo } from "../service/publicoService";

export const vistaPublicaTorneoQueryKey = (torneoId: number) =>
  ["torneo-publico", torneoId] as const;

export function useVistaPublicaTorneo(torneoId: number) {
  const query = useQuery({
    queryKey: vistaPublicaTorneoQueryKey(torneoId),
    queryFn: () => obtenerVistaPublicaTorneo(torneoId),
    enabled: Number.isInteger(torneoId) && torneoId > 0,
  });

  const fasesOrdenadas = useMemo(() => {
    const fases = query.data?.fases ?? [];
    return [...fases].sort((a, b) => a.orden - b.orden);
  }, [query.data?.fases]);

  const fasePorDefectoId = useMemo(() => {
    if (fasesOrdenadas.length === 0) {
      return null;
    }
    const activa = fasesOrdenadas.find((f) => f.estado === "activa");
    const ultimaIniciada = [...fasesOrdenadas]
      .reverse()
      .find((f) => f.estado !== "pendiente");
    return activa?.id ?? ultimaIniciada?.id ?? fasesOrdenadas[0].id;
  }, [fasesOrdenadas]);

  const [seleccionManualId, setSeleccionManualId] = useState<number | null>(
    null,
  );

  const faseActual = useMemo(() => {
    if (fasesOrdenadas.length === 0) {
      return null;
    }

    const idObjetivo = seleccionManualId ?? fasePorDefectoId;
    return (
      fasesOrdenadas.find((f) => f.id === idObjetivo) ??
      fasesOrdenadas.find((f) => f.id === fasePorDefectoId) ??
      fasesOrdenadas[0]
    );
  }, [fasesOrdenadas, seleccionManualId, fasePorDefectoId]);

  const setFaseSeleccionadaId = (id: number | null) => {
    setSeleccionManualId(id);
  };

  const esEliminacion = faseActual?.tipo === "eliminacion";
  const faseYaEmpezo = faseActual !== null && faseActual.estado !== "pendiente";

  return {
    torneo: query.data?.torneo ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    fasesOrdenadas,
    faseActual,
    setFaseSeleccionadaId,
    esEliminacion,
    faseYaEmpezo,
  };
}
