import { create } from "zustand";
import { persist } from "zustand/middleware";
import { setSessionExpiredHandler } from "@axios-client";
import type { UsuarioPublico } from "../types/auth.types";

interface AuthState {
  usuario: UsuarioPublico | null;
  sessionChecked: boolean;
  error: string | null;

  /** Establece el usuario autenticado y marca la sesión como verificada. */
  setUsuario: (usuario: UsuarioPublico | null) => void;
  /** Marca si ya se completó la verificación inicial de sesión. */
  setSessionChecked: (checked: boolean) => void;
  /** Guarda o limpia un mensaje de error de autenticación. */
  setError: (error: string | null) => void;
  /** Limpia el usuario y el error al cerrar sesión o expirar el token. */
  clearSession: (options?: { keepSessionChecked?: boolean }) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      sessionChecked: false,
      error: null,

      setUsuario: (usuario) =>
        set({
          usuario,
          sessionChecked: true,
          error: null,
        }),

      setSessionChecked: (sessionChecked) => set({ sessionChecked }),

      setError: (error) => set({ error }),

      clearSession: (options) =>
        set((state) => ({
          usuario: null,
          error: null,
          sessionChecked: options?.keepSessionChecked
            ? state.sessionChecked
            : true,
        })),
    }),
    {
      name: "gut-auth-storage",
      // Persistimos únicamente `usuario` para tener una referencia rápida en UI,
      // mientras que `sessionChecked` y `error` se reevalúan en cada carga.
      partialize: (state) => ({ usuario: state.usuario }),
    },
  ),
);

/**
 * Conecta el manejo global de sesión expirada (`401` fuera de rutas de auth)
 * con el store de autenticación.
 */
setSessionExpiredHandler(() => {
  useAuthStore.getState().clearSession({ keepSessionChecked: true });
});
