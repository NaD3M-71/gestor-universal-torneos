import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { feedback } from "@stores/useFeedbackStore";
import { useAuthStore } from "@features/auth/stores/useAuthStore";
import { torneoQueryKeys } from "@features/torneos/hooks/useTorneoQueries";
import {
  obtenerEquipos,
  crearEquipo,
  eliminarEquipo,
  asignarGrupos,
  sortearGrupos,
} from "../service/equipoService";
import type {
  AsignacionGrupoPayload,
  CrearEquipoDTO,
  Equipo,
} from "../types/equipo.types";

/**
 * Claves centralizadas para la caché de TanStack Query en el módulo de equipos.
 * Facilita invalidar todo lo relacionado a equipos cuando cambia algún dato en el servidor
 */
export const equipoQueryKeys = {
  all: ["equipos"] as const,
  porTorneo: (torneoId: number) =>
    [...equipoQueryKeys.all, "torneo", torneoId] as const,
};

export function useEquiposQuery(torneoId: number) {
  const usuario = useAuthStore((state) => state.usuario);
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  return useQuery<Equipo[], Error>({
    queryKey: equipoQueryKeys.porTorneo(torneoId),
    queryFn: () => obtenerEquipos(torneoId),
    enabled:
      Boolean(usuario) &&
      sessionChecked &&
      Number.isFinite(torneoId) &&
      torneoId > 0,
  });
}

/**
 * Mutación para crear un equipos en un torneo (`POST `/torneos/${torneoId}/equipos`).
 * Al completarse:
 * -Invalida las queries de la lista de equipos de ese torneo para refrescar
 * -Guarda el torneo recién editado en la caché de su detalle.
 * -Dispara una notificación de éxito o error mediante  el store de feedback
 */
export function useCrearEquipoMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<Equipo, Error, CrearEquipoDTO>({
    mutationFn: (datos) => crearEquipo(torneoId, datos),
    onSuccess: (nuevoEquipo) => {
      void queryClient.invalidateQueries({
        queryKey: equipoQueryKeys.porTorneo(torneoId),
      });
      void queryClient.invalidateQueries({
        queryKey: torneoQueryKeys.detalle(torneoId),
      });
      feedback.success(
        `Equipo "${nuevoEquipo.nombre}" inscripto.`,
        "Equipo agregado",
      );
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudo inscribir el equipo");
    },
  });
}

/**
 * Mutación para eliminar un equipo de un torneo (`DELETE /api/torneos/:id/equipos/:equipoId`).
 * Elimina la entrada del detalle en caché y refresca las listas de torneos.
 */
export function useEliminarEquipoMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: (equipoId) => eliminarEquipo(torneoId, equipoId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: equipoQueryKeys.porTorneo(torneoId),
      });
      void queryClient.invalidateQueries({
        queryKey: torneoQueryKeys.detalle(torneoId),
      });
      feedback.success("Equipo eliminado del torneo.", "Equipo quitado");
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudo eliminar el equipo");
    },
  });
}

/** Mutación para asignar equipos a grupos de un torneo (`PUT /api/torneos/:id/grupos`).
 * Al completarse:
 * -Invalida las queries de la lista de equipos de ese torneo para refrescar
 * -Dispara una notificación de éxito o error mediante  el store de feedback
 */
export function useAsignarGruposMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<Equipo[], Error, AsignacionGrupoPayload[]>({
    mutationFn: (asignaciones) => asignarGrupos(torneoId, asignaciones),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: equipoQueryKeys.porTorneo(torneoId),
      });
      feedback.success(
        "Asignaciones de grupos guardadas.",
        "Grupos actualizados",
      );
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudieron guardar los grupos");
    },
  });
}

/** Mutación para sortear los grupos de un torneo (`POST /api/torneos/:id/grupos/sorteo`).
 * Al completarse:
 * -Invalida las queries de la lista de equipos de ese torneo para refrescar
 * -Dispara una notificación de éxito o error mediante  el store de feedback
 */
export function useSortearGruposMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<Equipo[], Error, void>({
    mutationFn: () => sortearGrupos(torneoId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: equipoQueryKeys.porTorneo(torneoId),
      });
      feedback.success(
        "Los grupos se sortearon de forma equitativa.",
        "Sorteo completado",
      );
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudieron sortear los grupos");
    },
  });
}
