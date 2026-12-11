import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { feedback } from "@stores/useFeedbackStore";
import { useAuthStore } from "@features/auth";
import { torneoQueryKeys } from "@features/torneos";
import { faseQueryKeys } from "@features/fases";
import {
  cargarResultadoEnfrentamiento,
  listarEnfrentamientos,
} from "../service/enfrentamientoService";
import type {
  CargarResultadoDTO,
  Enfrentamiento,
  FiltrosEnfrentamientos,
  ListadoEnfrentamientos,
} from "../types/enfrentamiento.types";

/**
 * Claves centralizadas para la caché de TanStack Query
 */
export const enfrentamientoQueryKeys = {
  all: ["enfrentamientos"] as const,
  porTorneo: (torneoId: number) =>
    [...enfrentamientoQueryKeys.all, "torneo", torneoId] as const,
  lista: (torneoId: number, filtros: FiltrosEnfrentamientos = {}) =>
    [...enfrentamientoQueryKeys.porTorneo(torneoId), filtros] as const,
};

/**
 * Lista los enfrentamientos de una fase del torneo (`GET /api/torneos/:torneoId/enfrentamientos`).
 */
export function useEnfrentamientosQuery(
  torneoId: number,
  filtros: FiltrosEnfrentamientos = {},
  enabled = true,
) {
  const usuario = useAuthStore((state) => state.usuario);
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  return useQuery<ListadoEnfrentamientos, Error>({
    queryKey: enfrentamientoQueryKeys.lista(torneoId, filtros),
    queryFn: () => listarEnfrentamientos(torneoId, filtros),
    enabled:
      enabled &&
      Boolean(usuario) &&
      sessionChecked &&
      Number.isFinite(torneoId) &&
      torneoId > 0,
  });
}

export interface CargarResultadoVariables {
  enfrentamientoId: number;
  payload: CargarResultadoDTO;
}

/**
 * Mutación para cargar o corregir el resultado de un enfrentamiento
 * (`PUT /api/torneos/:torneoId/enfrentamientos/:id/resultado`).
 * Al tener éxito, invalida enfrentamientos, fases (posiciones, bracket, empates)
 * y detalle del torneo para mantener toda la pantalla sincronizada.
 */
export function useCargarResultadoMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<Enfrentamiento, Error, CargarResultadoVariables>({
    mutationFn: ({ enfrentamientoId, payload }) =>
      cargarResultadoEnfrentamiento(torneoId, enfrentamientoId, payload),
    onSuccess: () => {
      // Refresca la lista de partidos del torneo
      void queryClient.invalidateQueries({
        queryKey: enfrentamientoQueryKeys.porTorneo(torneoId),
      });
      // Refresca tablas de posiciones, brackets y empates de las fases
      void queryClient.invalidateQueries({
        queryKey: faseQueryKeys.porTorneo(torneoId),
      });
      // Refresca el torneo por si cambió algún estado o campeón
      void queryClient.invalidateQueries({
        queryKey: torneoQueryKeys.detalle(torneoId),
      });
      feedback.success(
        "El resultado se guardó correctamente.",
        "Resultado registrado",
      );
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudo guardar el resultado");
    },
  });
}
