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

/**
 * Hook orquestador de la vista de gestión de un torneo: unifica datos del
 * torneo, fase activa/seleccionada, consultas dependientes, estado del modal,
 * detección de partidos pendientes y mutaciones de escritura.
 */
export function useGestionTorneo(torneoId: number) {
  // Consulta principal del torneo
  const {
    data: torneo,
    isLoading: cargandoTorneo,
    error: errorTorneo,
  } = useTorneoDetalleQuery(torneoId);

  // Ordena las fases por su campo `orden` (evitando mutar `torneo.fases` original)
  const fasesOrdenadas = useMemo(() => {
    const lista = torneo?.fases ?? [];
    return [...lista].sort((a, b) => a.orden - b.orden);
  }, [torneo?.fases]);

  // ID elegido manualmente por el usuario al hacer clic en una pestaña de fase (`undefined` = selección automática)
  const [faseManualId, setFaseManualId] = useState<number | undefined>(
    undefined,
  );

  // Determina qué fase debe mostrarse: prioriza la elegida manualmente si sigue existiendo;
  // si no, busca la fase activa, luego la última cerrada y por último la primera configurada.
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

  // Objeto `Fase` completo correspondiente a `faseSeleccionadaId`
  const faseActual = useMemo(
    () => fasesOrdenadas.find((f) => f.id === faseSeleccionadaId),
    [fasesOrdenadas, faseSeleccionadaId],
  );

  // Banderas derivadas del estado del torneo y de la fase actual
  const esEliminacion = faseActual?.tipo === "eliminacion";
  const esFaseActiva =
    torneo?.estado === "en_curso" && faseActual?.estado === "activa";
  const faseYaEmpezo =
    faseActual?.estado === "activa" || faseActual?.estado === "cerrada";
  const esUltimaFase =
    faseActual !== undefined &&
    fasesOrdenadas.length > 0 &&
    fasesOrdenadas[fasesOrdenadas.length - 1]?.id === faseActual.id;

  //QUERIES Y MUTACIONES DE ESCRITURA

  // Consultas condicionales: solo se disparan cuando hay fase válida y aplica su modo
  // Tabla de posiciones: solo en fases de puntos ("liga" / "grupos") que ya empezaron
  const posicionesQuery = usePosicionesFaseQuery(
    torneoId,
    faseActual?.id,
    Boolean(faseActual && faseYaEmpezo && !esEliminacion),
  );

  // Cuadro eliminatorio: solo en fases de eliminación que ya empezaron
  const bracketQuery = useBracketFaseQuery(
    torneoId,
    faseActual?.id,
    Boolean(faseActual && faseYaEmpezo && esEliminacion),
  );

  // Listado de enfrentamientos de la fase: solo en fases de puntos que ya empezaron
  const enfrentamientosQuery = useEnfrentamientosQuery(
    torneoId,
    faseActual?.id ? { faseId: faseActual.id } : {},
    Boolean(faseActual && faseYaEmpezo && !esEliminacion),
  );

  // Empates pendientes: solo se consultan si la fase está activa y es de puntos
  const empatesQuery = useEmpatesFaseQuery(
    torneoId,
    faseActual?.id,
    Boolean(faseActual && esFaseActiva && !esEliminacion),
  );

  // Mutaciones de escritura sobre el torneo y la fase actual
  const cargarResultadoMutation = useCargarResultadoMutation(torneoId);
  const resolverDesempateMutation = useResolverDesempateMutation(
    torneoId,
    faseActual?.id ?? 0,
  );
  const cerrarFaseMutation = useCerrarFaseMutation(torneoId);

  // ESTADO DEL MODAL DE CARGA DE RESULTADO:(`null` cuando está cerrado)
  const [modalPartido, setModalPartido] = useState<{
    enfrentamiento: Enfrentamiento;
    modo: ModoCargaResultado;
  } | null>(null);

  // Calcula si quedan partidos sin resolver en una fase activa para bloquear/habilitar el cierre
  // Mientras las consultas de partidos o bracket están cargando o fallaron,
  // se asume `true` para no habilitar el cierre con datos incompletos o ausentes.
  const hayPartidosPendientes = useMemo(() => {
    if (!esFaseActiva) {
      return false;
    }
    if (!esEliminacion) {
      if (
        enfrentamientosQuery.isLoading ||
        enfrentamientosQuery.isError ||
        !enfrentamientosQuery.data
      ) {
        return true;
      }
      const partidos = enfrentamientosQuery.data.enfrentamientos ?? [];
      return partidos.some(
        (p) =>
          !(
            p.ganadorId !== null ||
            (p.resultadoA !== null && p.resultadoB !== null)
          ),
      );
    }

    if (bracketQuery.isLoading || bracketQuery.isError || !bracketQuery.data) {
      return true;
    }
    const bracket = bracketQuery.data;
    if (!bracket.idaYVuelta) {
      return bracket.rondas.some((r) =>
        r.partidos.some((p) => !p.esBye && p.ganadorId === null),
      );
    }
    // En ida y vuelta, si hay partido de vuelta (`vuelta !== null`) y aún no hay `ganadorId` de serie, está pendiente
    return bracket.rondas.some((r) =>
      r.cruces.some((c) => c.vuelta !== null && c.ganadorId === null),
    );
  }, [
    esFaseActiva,
    esEliminacion,
    enfrentamientosQuery.isLoading,
    enfrentamientosQuery.isError,
    enfrentamientosQuery.data,
    bracketQuery.isLoading,
    bracketQuery.isError,
    bracketQuery.data,
  ]);

  // HANDLERS DE ACCIONES DEL USUARIO: abrir/cerrar modal, guardar resultado, resolver desempate, cerrar fase
  const abrirModalResultado = (
    enfrentamiento: Enfrentamiento,
    modo: ModoCargaResultado,
  ) => {
    setModalPartido({ enfrentamiento, modo });
  };

  const cerrarModalResultado = () => {
    setModalPartido(null);
  };

  // Guarda el resultado y cierra el modal solo cuando la mutación termina sin error
  const handleGuardarResultado = async (
    enfrentamientoId: number,
    payload: CargarResultadoDTO,
  ) => {
    await cargarResultadoMutation.mutateAsync({ enfrentamientoId, payload });
    setModalPartido(null);
  };

  // Envía el orden manual de desempate para la fase actual
  const handleResolverDesempate = async (payload: ResolverDesempateDTO) => {
    await resolverDesempateMutation.mutateAsync(payload);
  };

  // Cierra la fase actual y, si el backend devuelve una `faseSiguiente`, enfoca esa nueva fase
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
