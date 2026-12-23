import axios from "axios";

/**
 * Forma esperada del cuerpo de error cuando el backend responde con
 * `errorHandler.ts` (por ejemplo: `{ error: { mensaje: "...", detalles: [...] } }`).
 */
export interface DetalleError {
  campo: string;
  mensaje: string;
}

interface BackendErrorCuerpo {
  error?: {
    mensaje?: unknown;
    detalles?: unknown;
  };
}

/**
 * Error normalizado que viaja desde la capa HTTP hacia hooks, stores y
 * formularios. Extiende `Error` para que `err instanceof Error` siempre sea
 * verdadero, pero además conserva el `status` HTTP y los errores por campo.
 */
export class ApiClientError extends Error {
  public readonly status?: number;
  public readonly fieldErrors: DetalleError[];

  constructor(
    message: string,
    options?: {
      status?: number;
      fieldErrors?: DetalleError[];
      cause?: unknown;
    },
  ) {
    // Pasamos `cause` para no perder el error original de Axios al depurar
    super(message, { cause: options?.cause });
    this.name = "ApiClientError";
    this.status = options?.status;
    this.fieldErrors = options?.fieldErrors ?? [];
  }
}

function extractFieldErrors(detalles: unknown): DetalleError[] {
  if (!Array.isArray(detalles)) return [];

  return detalles.flatMap((item) => {
    if (
      item &&
      typeof item === "object" &&
      "campo" in item &&
      "mensaje" in item
    ) {
      return [
        {
          campo: String((item as { campo: unknown }).campo),
          mensaje: String((item as { mensaje: unknown }).mensaje),
        },
      ];
    }
    return [];
  });
}

/**
 * Traduce cualquier tipo de error (Axios, Error estándar o algo desconocido)
 * a un mensaje legible en español, junto con su código HTTP y errores por campo.
 */
export function extractApiErrorMessage(error: unknown): {
  message: string;
  status?: number;
  fieldErrors: DetalleError[];
} {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as BackendErrorCuerpo | undefined;
    const backendMessage = data?.error?.mensaje;
    const fieldErrors = extractFieldErrors(data?.error?.detalles);

    // Prioridad: extraer el mensaje explícito enviado por nuestro backend
    if (
      typeof backendMessage === "string" &&
      backendMessage.trim().length > 0
    ) {
      return { message: backendMessage, status, fieldErrors };
    }

    if (error.code === "ERR_NETWORK") {
      return {
        message: "No se pudo contactar al servidor. Revisá tu conexión.",
        status,
        fieldErrors,
      };
    }

    if (error.code === "ECONNABORTED") {
      return {
        message: "La petición tardó demasiado en responder.",
        status,
        fieldErrors,
      };
    }

    // Respuesta HTTP sin el formato `{ error: { mensaje } }` esperado
    if (typeof status === "number") {
      return {
        message: `Error HTTP ${status}`,
        status,
        fieldErrors,
      };
    }

    // Errores que no vinieron de Axios
    return {
      message: error.message || "Error de red inesperado",
      status,
      fieldErrors,
    };
  }

  if (error instanceof Error) {
    return { message: error.message, fieldErrors: [] };
  }

  return { message: "Error inesperado", fieldErrors: [] };
}

/**
 * Extrae el código HTTPdel error
 */
export function getApiErrorStatus(error: unknown): number | undefined {
  if (error instanceof ApiClientError) {
    return error.status;
  }
  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    typeof (error as { status?: unknown }).status === "number"
  ) {
    return (error as { status: number }).status;
  }
  return undefined;
}

/**
 * Punto de entrada único para registrar el error en consola según su gravedad
 * y devolver una instancia lista de `ApiClientError`. Se llama desde el
 * interceptor de respuesta de Axios.
 */
export interface HandleApiErrorOptions {
  silentStatuses?: number[];
}

export function handleApiError(
  error: unknown,
  options?: HandleApiErrorOptions,
): ApiClientError {
  const { message, status, fieldErrors } = extractApiErrorMessage(error);
  const isSilentStatus =
    status !== undefined && options?.silentStatuses?.includes(status);

  if (!isSilentStatus) {
    if (!axios.isAxiosError(error)) {
      console.error("[api] Error no-HTTP:", error);
    } else if (status !== undefined && status >= 500) {
      console.error("[api] Error interno del servidor:", { status, message });
    } else {
      console.warn("[api] Error HTTP:", { status, message, fieldErrors });
    }
  }
  return new ApiClientError(message, { status, fieldErrors, cause: error });
}
