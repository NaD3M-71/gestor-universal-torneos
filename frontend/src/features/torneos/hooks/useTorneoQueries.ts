import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { feedback } from "@stores/useFeedbackStore";
import { useAuthStore } from "@features/auth/stores/useAuthStore";
import {
  obtenerTorneos,
  obtenerTorneo,
  crearTorneo,
  actualizarTorneo,
  iniciarTorneo,
  cancelarTorneo,
  eliminarTorneoBorrador,
  type RespuestaIniciarTorneo,
} from "../service/torneoService";
import type {
  ActualizarTorneoDTO,
  CrearTorneoDTO,
  Torneo,
} from "../types/torneo.types";

/**
 * Claves centralizadas para la caché de TanStack Query en el módulo de torneos.
 * Facilita invalidar todo lo relacionado a torneos cuando cambia algún dato en el servidor
 */
export const torneoQueryKeys = {
  all: ["torneos"] as const,
  lista: () => [...torneoQueryKeys.all, "lista"] as const,
  detalle: (id: number) => [...torneoQueryKeys.all, "detalle", id] as const,
};

/**
 * Obtiene los torneos del organizador autenticado (`GET /api/torneos`).
 * Solo se ejecuta cuando la sesión ya fue verificada y existe un usuario
 * activo, evitando peticiones innecesarias o 401 al arrancar sin sesión
 */
export function useTorneosQuery() {
  const usuario = useAuthStore((state) => state.usuario);
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  return useQuery<Torneo[], Error>({
    queryKey: torneoQueryKeys.lista(),
    queryFn: obtenerTorneos,
    enabled: Boolean(usuario) && sessionChecked,
  });
}

/**
 * Obtiene el detalle de un torneo específico (`GET /api/torneos/:id`).
 * Se habilita únicamente si hay sesión válida y el id es un número positivo.
 */
export function useTorneoDetalleQuery(id: number) {
  const usuario = useAuthStore((state) => state.usuario);
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  return useQuery<Torneo, Error>({
    queryKey: torneoQueryKeys.detalle(id),
    queryFn: () => obtenerTorneo(id),
    enabled:
      Boolean(usuario) && sessionChecked && Number.isFinite(id) && id > 0,
  });
}

/**
 * Mutación para crear un torneo en estado borrador (`POST /api/torneos`).
 * Al completarse:
 * -Invalida las queries de torneos para refrescar listados.
 * -Guarda el torneo recién creado en la caché de su detalle.
 * -Dispara una notificación de éxito o error mediante  el store de feedback
 */
export function useCrearTorneoMutation() {
  const queryClient = useQueryClient(); // busca el <QueryClientProvider client="{queryClient}"> que pusimos en el App.tsx

  return useMutation<Torneo, Error, CrearTorneoDTO>({
    mutationFn: crearTorneo,
    onSuccess: (nuevoTorneo) => {
      void queryClient.invalidateQueries({ queryKey: torneoQueryKeys.all });
      queryClient.setQueryData(
        torneoQueryKeys.detalle(nuevoTorneo.id),
        nuevoTorneo, // Guarda directamente el nuevo torneo en la caché de su detalle (["torneos", "detalle", id])
      );
      feedback.success(
        `Torneo "${nuevoTorneo.nombre}" creado en borrador.`,
        "Torneo creado",
      );
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudo crear el torneo");
    },
  });
}

/**
 * Mutación para actualizar la configuración de un torneo en borrador (`PATCH /api/torneos/:id`).
 * Sincroniza la caché del detalle e invalida la query la lista general
 */
export function useActualizarTorneoMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<Torneo, Error, ActualizarTorneoDTO>({
    mutationFn: (cambios) => actualizarTorneo(torneoId, cambios),
    onSuccess: (torneoActualizado) => {
      void queryClient.invalidateQueries({ queryKey: torneoQueryKeys.all });
      queryClient.setQueryData(
        torneoQueryKeys.detalle(torneoId),
        torneoActualizado,
      );
      feedback.success("Configuración guardada.", "Torneo actualizado");
    },
    onError: (err) => {
      feedback.error(err.message, "No se pudo actualizar el torneo");
    },
  });
}

/**
 * Mutación para iniciar oficialmente un torneo (`PATCH /api/torneos/:id/iniciar`).
 * El endpoint devuelve `{ torneo, fase }`; actualizamos la caché con el torneo
 * ya pasado a `en_curso` e invalidamos listados para que cambie de pestaña.
 */
export function useIniciarTorneoMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<RespuestaIniciarTorneo, Error, void>({
    mutationFn: () => iniciarTorneo(torneoId),
    onSuccess: ({ torneo }) => {
      void queryClient.invalidateQueries({ queryKey: torneoQueryKeys.all });
      queryClient.setQueryData(torneoQueryKeys.detalle(torneoId), torneo);
      feedback.success(
        `¡El torneo "${torneo.nombre}" ya está en curso!`,
        "Torneo iniciado",
      );
    },
    onError: (err: Error) => {
      feedback.error(err.message, "No se pudo iniciar el torneo");
    },
  });
}

/**
 * Mutación para cancelar un torneo (`PATCH /api/torneos/:id/cancelar`).
 * Actualiza el estado en caché a `cancelado` e informa al usuario.
 */
export function useCancelarTorneoMutation(torneoId: number) {
  const queryClient = useQueryClient();

  return useMutation<Torneo, Error, void>({
    mutationFn: () => cancelarTorneo(torneoId),
    onSuccess: (torneo) => {
      void queryClient.invalidateQueries({ queryKey: torneoQueryKeys.all });
      queryClient.setQueryData(torneoQueryKeys.detalle(torneoId), torneo);
      feedback.info(
        `El torneo "${torneo.nombre}" fue cancelado.`,
        "Torneo cancelado",
      );
    },
    onError: (err: Error) => {
      feedback.error(err.message, "No se pudo cancelar el torneo");
    },
  });
}

/**
 * Mutación para eliminar un torneo en borrador (`DELETE /api/torneos/:id`).
 * Elimina la entrada del detalle en caché y refresca las listas de torneos.
 */
export function useEliminarTorneoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => eliminarTorneoBorrador(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: torneoQueryKeys.detalle(id) });
      void queryClient.invalidateQueries({ queryKey: torneoQueryKeys.all });
      feedback.success("Borrador eliminado.", "Torneo eliminado");
    },
    onError: (err: Error) => {
      feedback.error(err.message, "No se pudo eliminar el torneo");
    },
  });
}
