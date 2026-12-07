import { useMemo, useState } from "react";
import { useTorneoDetalleQuery } from "@features/torneos/hooks/useTorneoQueries";
import {
  useBracketFaseQuery,
  useCerrarFaseMutation,
  useEmpatesFaseQuery,
  usePosicionesFaseQuery,
  useResolverDesempateMutation,
} from "@features/fases/hooks/useFaseQueries";
import {
  useCargarResultadoMutation,
  useEnfrentamientosQuery,
} from "@features/enfrentamientos/hooks/useEnfrentamientoQueries";
import type {
  CargarResultadoDTO,
  Enfrentamiento,
} from "@features/enfrentamientos/types/enfrentamiento.types";
import type { ModoCargaResultado } from "@features/enfrentamientos/validators/enfrentamiento.validator";
import type { ResolverDesempateDTO } from "@features/fases/types/fase.types";

export function useGestionTorneo(torneoId: number) {
  const {
    data: torneo,
    isLoading: cargandoTorneo,
    error: errorTorneo,
  } = useTorneoDetalleQuery(torneoId);

  const fasesOrdenadas = useMemo(() => {
    const lista = torneo?.fases ?? [];
    return [...lista].sort((a, b) => a.orden - b.orden);
  }, [torneo?.fases]);

  const [faseManualId, setFaseManualId] = useState<number | undefined>(
    undefined,
  );

  const faseSeleccionadaId = useMemo(() => {
    if (fasesOrdenadas.length === 0) {
      return undefined;
    }
    if (
      faseManualId !== undefined &&
      fasesOrdenadas.some((f) => f.id === faseManualId)
    ) {
      return faseManualId;
    }
    const activa = fasesOrdenadas.find((f) => f.estado === "activa");
    const cerradaReciente = [...fasesOrdenadas]
      .reverse()
      .find((f) => f.estado === "cerrada");
    return (activa ?? cerradaReciente ?? fasesOrdenadas[0])?.id;
  }, [fasesOrdenadas, faseManualId]);

  const faseActual = useMemo(
    () => fasesOrdenadas.find((f) => f.id === faseSeleccionadaId),
    [fasesOrdenadas, faseSeleccionadaId],
  );

  const esEliminacion = faseActual?.tipo === "eliminacion";
  const esFaseActiva =
    torneo?.estado === "en_curso" && faseActual?.estado === "activa";
  const faseYaEmpezo =
    faseActual?.estado === "activa" || faseActual?.estado === "cerrada";
  const esUltimaFase =
    faseActual !== undefined &&
    fasesOrdenadas.length > 0 &&
    fasesOrdenadas[fasesOrdenadas.length - 1]?.id === faseActual.id;

  const posicionesQuery = usePosicionesFaseQuery(
    torneoId,
    faseActual?.id,
    Boolean(faseActual && faseYaEmpezo && !esEliminacion),
  );

  const bracketQuery = useBracketFaseQuery(
    torneoId,
    faseActual?.id,
    Boolean(faseActual && faseYaEmpezo && esEliminacion),
  );

  const enfrentamientosQuery = useEnfrentamientosQuery(
    torneoId,
    faseActual?.id ? { faseId: faseActual.id } : {},
    Boolean(faseActual && faseYaEmpezo && !esEliminacion),
  );

  const empatesQuery = useEmpatesFaseQuery(
    torneoId,
    faseActual?.id,
    Boolean(faseActual && esFaseActiva && !esEliminacion),
  );

  const cargarResultadoMutation = useCargarResultadoMutation(torneoId);
  const resolverDesempateMutation = useResolverDesempateMutation(
    torneoId,
    faseActual?.id ?? 0,
  );
  const cerrarFaseMutation = useCerrarFaseMutation(torneoId);

  const [modalPartido, setModalPartido] = useState<{
    enfrentamiento: Enfrentamiento;
    modo: ModoCargaResultado;
  } | null>(null);

  const hayPartidosPendientes = useMemo(() => {
    if (!esFaseActiva) {
      return false;
    }
    if (!esEliminacion) {
      const partidos = enfrentamientosQuery.data?.enfrentamientos ?? [];
      return partidos.some(
        (p) =>
          !(
            p.ganadorId !== null ||
            (p.resultadoA !== null && p.resultadoB !== null)
          ),
      );
    }
    const bracket = bracketQuery.data;
    if (!bracket) {
      return false;
    }
    if (!bracket.idaYVuelta) {
      return bracket.rondas.some((r) =>
        r.partidos.some((p) => !p.esBye && p.ganadorId === null),
      );
    }
    return bracket.rondas.some((r) =>
      r.cruces.some((c) => c.vuelta !== null && c.ganadorId === null),
    );
  }, [
    esFaseActiva,
    esEliminacion,
    enfrentamientosQuery.data?.enfrentamientos,
    bracketQuery.data,
  ]);

  const abrirModalResultado = (
    enfrentamiento: Enfrentamiento,
    modo: ModoCargaResultado,
  ) => {
    setModalPartido({ enfrentamiento, modo });
  };

  const cerrarModalResultado = () => {
    setModalPartido(null);
  };

  const handleGuardarResultado = async (
    enfrentamientoId: number,
    payload: CargarResultadoDTO,
  ) => {
    await cargarResultadoMutation.mutateAsync({ enfrentamientoId, payload });
    setModalPartido(null);
  };

  const handleResolverDesempate = async (payload: ResolverDesempateDTO) => {
    await resolverDesempateMutation.mutateAsync(payload);
  };

  const handleCerrarFase = async () => {
    if (!faseActual) {
      return;
    }
    const respuesta = await cerrarFaseMutation.mutateAsync(faseActual.id);
    if (respuesta.faseSiguiente) {
      setFaseManualId(respuesta.faseSiguiente.id);
    }
  };

  return {
    torneo,
    cargandoTorneo,
    errorTorneo,
    fasesOrdenadas,
    faseActual,
    esEliminacion,
    esFaseActiva,
    faseYaEmpezo,
    esUltimaFase,
    posicionesQuery,
    bracketQuery,
    enfrentamientosQuery,
    empatesQuery,
    hayPartidosPendientes,
    modalPartido,
    guardandoResultado: cargarResultadoMutation.isPending,
    resolviendoDesempate: resolverDesempateMutation.isPending,
    cerrandoFase: cerrarFaseMutation.isPending,
    setFaseSeleccionadaId: setFaseManualId,
    abrirModalResultado,
    cerrarModalResultado,
    handleGuardarResultado,
    handleResolverDesempate,
    handleCerrarFase,
  };
}
