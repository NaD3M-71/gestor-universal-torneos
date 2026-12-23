import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { feedback } from "@stores/useFeedbackStore";
import { authService } from "../services/auth.service";
import { useAuthStore } from "../stores/useAuthStore";
import type {
  CredencialesLogin,
  DatosRegistro,
  UsuarioPublico,
} from "../types/auth.types";

/** Claves centralizadas de TanStack Query para el módulo de autenticación. */
export const authQueryKeys = {
  all: ["auth"] as const,
  currentUser: () => [...authQueryKeys.all, "currentUser"] as const,
};

/**
 * Verifica la sesión actual contra `GET /api/auth/me` y sincroniza el estado
 * con `useAuthStore`.
 */
export function useCurrentUserQuery(options?: { enabled?: boolean }) {
  const setUsuario = useAuthStore((state) => state.setUsuario);
  const setSessionChecked = useAuthStore((state) => state.setSessionChecked);
  const clearSession = useAuthStore((state) => state.clearSession);

  return useQuery<UsuarioPublico>({
    queryKey: authQueryKeys.currentUser(),
    enabled: options?.enabled ?? true,
    // No reintentar /auth/me si el usuario no está autenticado (401)
    retry: false,
    staleTime: 1000 * 60 * 5,
    queryFn: async () => {
      try {
        const usuario = await authService.getCurrentUser();
        setUsuario(usuario);
        return usuario;
      } catch (err) {
        // Si no hay sesión activa o expiró, limpiamos el estado y marcamos
        // que la verificación ya terminó para no bloquear rutas/UI.
        clearSession();
        setSessionChecked(true);
        throw err;
      }
    },
  });
}

/**
 * Mutación para iniciar sesión (`POST /api/auth/login`)
 */
export function useLoginMutation() {
  const queryClient = useQueryClient();
  const setUsuario = useAuthStore((state) => state.setUsuario);
  const setError = useAuthStore((state) => state.setError);

  return useMutation<UsuarioPublico, Error, CredencialesLogin>({
    mutationFn: (credenciales) => authService.login(credenciales),
    onMutate: () => {
      setError(null);
    },
    onSuccess: (usuario) => {
      setUsuario(usuario);
      queryClient.setQueryData(authQueryKeys.currentUser(), usuario);
      feedback.success(`¡Hola de nuevo, ${usuario.nombre}!`, "Sesión iniciada");
    },
    onError: (err) => {
      setError(err.message);
      feedback.error(err.message, "No se pudo iniciar sesión");
    },
  });
}

/**
 * Mutación para registrar un nuevo organizador (`POST /api/auth/registro`).
 */
export function useRegisterMutation() {
  //const queryClient = useQueryClient();
  //const setUsuario = useAuthStore((state) => state.setUsuario);
  const setError = useAuthStore((state) => state.setError);

  return useMutation<UsuarioPublico, Error, DatosRegistro>({
    mutationFn: (datos) => authService.register(datos),
    onMutate: () => {
      setError(null);
    },
    onSuccess: () => {
      //setUsuario(usuario);
      //queryClient.setQueryData(authQueryKeys.currentUser(), usuario);
      feedback.success(
        "Tu cuenta de organizador fue creada correctamente.",
        "Registro completado",
      );
    },
    onError: (err) => {
      setError(err.message);
      feedback.error(err.message, "No se pudo completar el registro");
    },
  });
}

/**
 * Mutación para cerrar sesión (`POST /api/auth/logout`).
 * Limpia el store y la caché de TanStack Query incluso si la petición falla.
 */
export function useLogoutMutation() {
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation<void, Error, void>({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      clearSession();
      queryClient.removeQueries({ queryKey: authQueryKeys.currentUser() });
      // Limpiamos datos privados o dependientes de sesión de la caché
      queryClient.clear();
      feedback.info("Cerraste sesión.", "Hasta pronto");
    },
  });
}
