import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { feedback } from "@stores/useFeedbackStore";
import { useAuthStore } from "@features/auth/stores/useAuthStore";
import { torneoQueryKeys } from "@features/torneos/hooks/useTorneoQueries";
import { enfrentamientoQueryKeys } from "@features/enfrentamientos/hooks/useEnfrentamientoQueries";
import {
  cerrarFaseTorneo,
  obtenerBracketFase,
  obtenerEmpatesFase,
  obtenerPosicionesFase,
  resolverDesempateFase,
} from "../service/faseService";
import type {
  BracketTorneo,
  EmpatesDeFase,
  FaseCerradaRespuesta,
  ResolverDesempateDTO,
  ResultadoDesempate,
  TablaPosiciones,
} from "../types/fase.types";

/**
 * Claves centralizadas para la caché de TanStack Query en el módulo de fases.
 */
export const faseQueryKeys = {
  all: ["fases"] as const,
  porTorneo: (torneoId: number) =>
    [...faseQueryKeys.all, "torneo", torneoId] as const,
  posiciones: (torneoId: number, faseId?: number) =>
    [
      ...faseQueryKeys.porTorneo(torneoId),
      "posiciones",
      faseId ?? "activa",
    ] as const,
  bracket: (torneoId: number, faseId?: number) =>
    [
      ...faseQueryKeys.porTorneo(torneoId),
      "bracket",
      faseId ?? "activa",
    ] as const,
  empates: (torneoId: number, faseId: number) =>
    [...faseQueryKeys.porTorneo(torneoId), "empates", faseId] as const,
};

/**
 * Obtiene la tabla de posiciones de una fase de liga o grupos
 * (`GET /api/torneos/:torneoId/posiciones`).
 */
export function usePosicionesFaseQuery(
  torneoId: number,
  faseId?: number,
  enabled = true,
) {
  const usuario = useAuthStore((state) => state.usuario);
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  return useQuery<TablaPosiciones, Error>({
    queryKey: faseQueryKeys.posiciones(torneoId, faseId),
    queryFn: () => obtenerPosicionesFase(torneoId, faseId),
    enabled:
      enabled &&
      Boolean(usuario) &&
      sessionChecked &&
      Number.isFinite(torneoId) &&
      torneoId > 0,
  });
}

/**
 * Obtiene el cuadro de una fase de eliminación, evita pedir brackets para fases
 * que no son eliminatorias o que aún no comenzaron.
 * (`GET /api/torneos/:torneoId/bracket`).
 */
export function useBracketFaseQuery(
  torneoId: number,
  faseId?: number,
  enabled = true,
) {
  const usuario = useAuthStore((state) => state.usuario);
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  return useQuery<BracketTorneo, Error>({
    queryKey: faseQueryKeys.bracket(torneoId, faseId),
    queryFn: () => obtenerBracketFase(torneoId, faseId),
    enabled:
      enabled &&
      Boolean(usuario) &&
      sessionChecked &&
      Number.isFinite(torneoId) &&
      torneoId > 0,
  });
}

/**
 * Consulta los empates relevantes que impiden cerrar una fase de liga o grupos
 * (`GET /api/torneos/:torneoId/fases/:faseId/empates`).
 */
export function useEmpatesFaseQuery(
  torneoId: number,
  faseId: number | undefined,
  enabled = true,
) {
  const usuario = useAuthStore((state) => state.usuario);
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  return useQuery<EmpatesDeFase, Error>({
    queryKey: faseQueryKeys.empates(torneoId, faseId ?? 0),
    queryFn: () => obtenerEmpatesFase(torneoId, faseId as number),
    enabled:
      enabled &&
      Boolean(usuario) &&
      sessionChecked &&
      Number.isFinite(torneoId) &&
      torneoId > 0 &&
      faseId !== undefined &&
      Number.isFinite(faseId) &&
      faseId > 0,
  });
}
/**
 * Mutación para guardar el orden manual de desempate en una fase.
 * Al tener éxito, refresca las queries de fases y el detalle del torneo para
 * reflejar el nuevo orden/ventaja y avisa si aún quedan empates por resolver.
 * (`PUT /api/torneos/:torneoId/fases/:faseId/desempate`).
 */
export function useResolverDesempateMutation(torneoId: number, faseId: number) {
  const queryClient = useQueryClient();

  return useMutation<ResultadoDesempate, Error, ResolverDesempateDTO>({
    mutationFn: (payload) => resolverDesempateFase(torneoId, faseId, payload),
    onSuccess: ({ empates }) => {
      void queryClient.invalidateQueries({
        queryKey: faseQueryKeys.porTorneo(torneoId),
      });
      void queryClient.invalidateQueries({
        queryKey: torneoQueryKeys.detalle(torneoId),
      });
      feedback.success(
        empates.length === 0
          ? "Desempate resuelto. Ya podés cerrar la fase."
          : "Desempate guardado. Aún quedan empates por resolver.",
        "Desempate aplicado",
      );
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudo resolver el desempate");
    },
  });
}

/**
 * Mutación para cerrar una fase activa.
 * Invalida fases, enfrentamientos y listados de torneos; si el backend devuelve
 * el torneo ya finalizado, actualiza directamente su caché en `detalle` y
 * muestra el campeón si existe.
 * (`PATCH /api/torneos/:torneoId/fases/:faseId/cerrar`).
 */
export function useCerrarFaseMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<FaseCerradaRespuesta, Error, number>({
    mutationFn: (faseId) => cerrarFaseTorneo(torneoId, faseId),
    onSuccess: ({ faseSiguiente, torneo }) => {
      void queryClient.invalidateQueries({
        queryKey: faseQueryKeys.porTorneo(torneoId),
      });
      void queryClient.invalidateQueries({
        queryKey: enfrentamientoQueryKeys.porTorneo(torneoId),
      });
      void queryClient.invalidateQueries({
        queryKey: torneoQueryKeys.all,
      });

      if (torneo !== null) {
        queryClient.setQueryData(torneoQueryKeys.detalle(torneoId), torneo);
        feedback.success(
          torneo.campeon
            ? `¡Torneo finalizado! Campeón: ${torneo.campeon.nombre}.`
            : "El torneo ha finalizado.",
          "Torneo finalizado",
        );
      } else if (faseSiguiente !== null) {
        feedback.success(
          "La fase se cerró y se activó la siguiente etapa.",
          "Fase cerrada",
        );
      } else {
        feedback.success("La fase se cerró correctamente.", "Fase cerrada");
      }
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudo cerrar la fase");
    },
  });
}
