import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useAsignarGruposMutation,
  useEliminarEquipoMutation,
  useEquiposQuery,
  useSortearGruposMutation,
} from "@features/equipos/hooks/useEquipoQueries";
import { InscripcionEquiposForm } from "@features/equipos/components/InscripcionEquiposForm";
import type { Equipo } from "@features/equipos/types/equipo.types";
import {
  useCancelarTorneoMutation,
  useIniciarTorneoMutation,
  useTorneoDetalleQuery,
} from "./useTorneoQueries";
import { getErrorMessage } from "@utils/mapBackendFieldErrors";

export type ConfirmVariant = "primary" | "danger" | "warning";

interface ModalConfirmConfig {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  variant: ConfirmVariant;
  onConfirm: () => Promise<void>;
}

const construirMapaGrupos = (
  equipos: Equipo[],
): Record<number, number | null> => {
  const mapa: Record<number, number | null> = {};
  for (const eq of equipos) {
    mapa[eq.id] = eq.grupo;
  }
  return mapa;
};

export const useEditarTorneo = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const torneoId = Number(id);

  // Queries de lectura con TanStack Query (sin useEffect manual)
  const {
    data: torneo,
    isLoading: isLoadingTorneo,
    isError: isErrorTorneo,
  } = useTorneoDetalleQuery(torneoId);

  const {
    data: equipos = [],
    isLoading: isLoadingEquipos,
    isError: isErrorEquipos,
  } = useEquiposQuery(torneoId);

  // Mutaciones del dominio de equipos y ciclo de vida del torneo
  const eliminarEquipoMutation = useEliminarEquipoMutation(torneoId);
  const asignarGruposMutation = useAsignarGruposMutation(torneoId);
  const sortearGruposMutation = useSortearGruposMutation(torneoId);
  const iniciarTorneoMutation = useIniciarTorneoMutation(torneoId);
  const cancelarTorneoMutation = useCancelarTorneoMutation(torneoId);

  // Estado local de UI: errores de validación/acción, grupos en edición y modal de confirmación
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [asignacionesGrupos, setAsignacionesGrupos] = useState<
    Record<number, number | null>
  >({});

  const [modalConfig, setModalConfig] = useState<ModalConfirmConfig>({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "Confirmar",
    variant: "primary",
    onConfirm: async () => {},
  });

  // Firma estable para evitar re-sincronizaciones innecesarias en useEffect
  const firmaEquipos = useMemo(
    () => equipos.map((eq) => `${eq.id}:${eq.grupo ?? ""}`).join("|"),
    [equipos],
  );
  const claveSincronizacion = `${torneoId}:${firmaEquipos}`;
  const [ultimaClaveSincronizada, setUltimaClaveSincronizada] =
    useState<string>(claveSincronizacion);

  if (ultimaClaveSincronizada !== claveSincronizacion) {
    setUltimaClaveSincronizada(claveSincronizacion);
    setAsignacionesGrupos(construirMapaGrupos(equipos));
  }

  const loading = isLoadingTorneo || isLoadingEquipos;
  const error =
    errorLocal ||
    (isErrorTorneo || isErrorEquipos
      ? "No se pudo cargar la información del torneo."
      : null);

  const isProcessingModal =
    eliminarEquipoMutation.isPending ||
    iniciarTorneoMutation.isPending ||
    cancelarTorneoMutation.isPending;

  const cerrarModal = () => {
    if (isProcessingModal) return;
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
  };

  const cupoAlcanzado = torneo
    ? equipos.length >= torneo.cantidadParticipantes
    : false;
  const esGrupos = torneo?.formato === "grupos_eliminatorias";
  const cantidadGrupos = torneo?.cantidadGrupos ?? 0;

  // Conteo de equipos por grupo para validar balance antes de guardar o iniciar
  const conteoPorGrupo = useMemo(() => {
    const conteo: Record<number, number> = {};
    for (let i = 1; i <= cantidadGrupos; i++) {
      conteo[i] = 0;
    }
    for (const grupo of Object.values(asignacionesGrupos)) {
      if (grupo !== null && conteo[grupo] !== undefined) {
        conteo[grupo]++;
      }
    }
    return conteo;
  }, [asignacionesGrupos, cantidadGrupos]);

  const hayCambiosSinGuardar = useMemo(() => {
    if (!esGrupos) return false;
    const persistidos = construirMapaGrupos(equipos);
    return equipos.some(
      (eq) =>
        (asignacionesGrupos[eq.id] ?? null) !== (persistidos[eq.id] ?? null),
    );
  }, [esGrupos, equipos, asignacionesGrupos]);

  const validarDistribucionGrupos = (): boolean => {
    const hayEquiposSinGrupo = equipos.some(
      (eq) =>
        asignacionesGrupos[eq.id] === null ||
        asignacionesGrupos[eq.id] === undefined,
    );

    if (hayEquiposSinGrupo) {
      setErrorLocal(
        "Hay equipos sin grupo asignado. Todos deben pertenecer a un grupo.",
      );
      return false;
    }

    const cantidades = Object.values(conteoPorGrupo);
    if (cantidades.length > 0) {
      const maxCant = Math.max(...cantidades);
      const minCant = Math.min(...cantidades);

      if (maxCant - minCant > 1) {
        setErrorLocal(
          'Los grupos están desbalanceados. Todos los grupos deben tener la misma cantidad de equipos (o diferencia máxima de 1). Usá "Sortear Grupos al Azar" para distribuirlos automáticamente.',
        );
        return false;
      }
    }

    setErrorLocal(null);
    return true;
  };

  const handleCambioGrupoLocal = (equipoId: number, grupo: number | null) => {
    setErrorLocal(null);
    setAsignacionesGrupos((prev) => ({
      ...prev,
      [equipoId]: grupo,
    }));
  };

  const handleGuardarGrupos = async () => {
    if (esGrupos && !validarDistribucionGrupos()) return;

    try {
      setErrorLocal(null);
      const asignacionesPayload = equipos.map((eq) => ({
        equipoId: eq.id,
        grupo: asignacionesGrupos[eq.id] ?? null,
      }));

      const equiposActualizados =
        await asignarGruposMutation.mutateAsync(asignacionesPayload);
      if (Array.isArray(equiposActualizados)) {
        setAsignacionesGrupos(construirMapaGrupos(equiposActualizados));
      }
    } catch (err) {
      setErrorLocal(getErrorMessage(err, "Error al guardar los grupos."));
    }
  };

  const handleSortearGrupos = async () => {
    try {
      setErrorLocal(null);
      const equiposActualizados = await sortearGruposMutation.mutateAsync();
      if (Array.isArray(equiposActualizados)) {
        setAsignacionesGrupos(construirMapaGrupos(equiposActualizados));
      }
    } catch (err) {
      setErrorLocal(getErrorMessage(err, "Error al sortear los grupos."));
    }
  };

  const handleEliminarEquipo = (equipoId: number) => {
    setModalConfig({
      isOpen: true,
      title: "Eliminar equipo",
      message:
        "¿Estás seguro de que querés quitar al equipo del torneo? Esta acción no se puede deshacer.",
      confirmText: "Sí, eliminar",
      variant: "danger",
      onConfirm: async () => {
        try {
          setErrorLocal(null);
          await eliminarEquipoMutation.mutateAsync(equipoId);
        } catch (err) {
          setErrorLocal(getErrorMessage(err, "No se pudo eliminar el equipo."));
        } finally {
          setModalConfig((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleIniciarTorneo = () => {
    if (esGrupos && !validarDistribucionGrupos()) {
      return;
    }

    if (hayCambiosSinGuardar) {
      setErrorLocal(
        "Tenés cambios en la distribución de grupos sin guardar. Guardá las asignaciones antes de iniciar el torneo.",
      );
      return;
    }

    const cupoMaximoConfigurado = torneo?.cantidadParticipantes ?? 0;
    const inscriptosActuales = equipos.length;
    const hayDiferenciaCupo = inscriptosActuales < cupoMaximoConfigurado;

    const mensaje = hayDiferenciaCupo
      ? `Habías configurado un límite máximo de ${cupoMaximoConfigurado} participantes, pero el torneo se ajustará e iniciará oficialmente con los ${inscriptosActuales} equipos inscriptos. Una vez iniciado, no se podrán agregar ni quitar equipos.`
      : `El torneo iniciará oficialmente con ${inscriptosActuales} equipos. Una vez iniciado, la configuración quedará bloqueada y no se podrán agregar más equipos.`;

    setModalConfig({
      isOpen: true,
      title: hayDiferenciaCupo
        ? "Iniciar torneo con ajuste de cupo"
        : "Iniciar Torneo Oficial",
      message: mensaje,
      confirmText: "🚀 Iniciar competencia",
      variant: hayDiferenciaCupo ? "warning" : "primary",
      onConfirm: async () => {
        try {
          setErrorLocal(null);
          await iniciarTorneoMutation.mutateAsync();
          navigate("/torneos");
        } catch (err) {
          setErrorLocal(getErrorMessage(err, "Error al iniciar el torneo."));
        } finally {
          setModalConfig((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleCancelarTorneo = () => {
    setModalConfig({
      isOpen: true,
      title: "Cancelar torneo",
      message:
        "¿Estás seguro de que querés cancelar este torneo en borrador? Se perderá la configuración y los equipos inscriptos.",
      confirmText: "Sí, cancelar torneo",
      variant: "danger",
      onConfirm: async () => {
        try {
          setErrorLocal(null);
          await cancelarTorneoMutation.mutateAsync();
          navigate("/torneos");
        } catch (err) {
          setErrorLocal(getErrorMessage(err, "No se pudo cancelar el torneo."));
        } finally {
          setModalConfig((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const volverAMisTorneos = () => {
    navigate("/torneos");
  };

  return {
    torneoId,
    torneo,
    equipos,
    loading,
    error,
    cupoAlcanzado,
    esGrupos,
    cantidadGrupos,
    asignacionesGrupos,
    hayCambiosSinGuardar,
    isGuardandoGrupos: asignarGruposMutation.isPending,
    isSorteandoGrupos: sortearGruposMutation.isPending,
    handleCambioGrupoLocal,
    handleGuardarGrupos,
    handleSortearGrupos,
    handleEliminarEquipo,
    handleIniciarTorneo,
    handleCancelarTorneo,
    modalConfig,
    cerrarModal,
    isProcessingModal,
    volverAMisTorneos,
    InscripcionEquiposForm,
  };
};
