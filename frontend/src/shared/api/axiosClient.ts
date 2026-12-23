import axios, { type AxiosError } from "axios";
import { handleApiError } from "./handleApiError";

declare module "axios" {
  export interface AxiosRequestConfig {
    /** Evita loguear en consola los estados HTTP indicados (p. ej. [401]). */
    silentStatuses?: number[];
  }
}

export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000/api"
).replace(/\/$/, "");

/**
 * Callback opcional que se registra desde el módulo de autenticación cuando
 * el backend responde `401` (sesión vencida o inválida).
 *
 * Se configura mediante `setSessionExpiredHandler` en vez de importar
 * `authStore` directamente acá para evitar dependencias circulares:
 * `authStore` -> `auth.service` -> `axiosClient` -> `authStore`.
 */

let onSessionExpired: (() => void) | null = null;

/**
 * Callback opcional para mostrar notificaciones globales (por ejemplo, `403`
 * cuando el usuario intenta hacer algo sin permisos). Se conectará cuando
 * tengamos listo el store de feedback.
 */
let onForbidden: ((message: string) => void) | null = null;

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

export function setForbiddenHandler(
  handler: ((message: string) => void) | null,
): void {
  onForbidden = handler;
}

export const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  // Necesario para que el navegador envíe y reciba la cookie httpOnly con el JWT
  withCredentials: true,
});

/**
 * Interceptor de respuesta: corre cada vez que llega un error desde Axios.
 * 1. Normaliza el error con `handleApiError` (`ApiClientError`).
 * 2. Si el error es `401` en una ruta distinta a login/registro/sesión actual,
 *    dispara la limpieza de sesión registrada.
 * 3. Si el error es `403`, notifica acceso denegado si hay un handler registrado.
 * 4. Rechaza la promesa con el error normalizado para que lo capturen los hooks.
 */
axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const silentStatuses = error.config?.silentStatuses;
    const normalizedError = handleApiError(error, { silentStatuses });
    const status = normalizedError.status;
    const requestUrl = error.config?.url ?? "";

    // En login, registro o consulta inicial de sesión (/auth/me), un 401 es un
    // resultado esperado del flujo (credenciales inválidas o sin sesión activa),
    // no una sesión que "acaba de expirar" a mitad del uso.
    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/registro") ||
      requestUrl.includes("/auth/me");

    if (status === 401 && !isAuthEndpoint) {
      onSessionExpired?.();
    } else if (status === 403) {
      onForbidden?.("No tenés permisos para realizar esta acción.");
    }

    return Promise.reject(normalizedError);
  },
);
