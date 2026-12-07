import { ApiClientError } from "@api/handleApiError";

/**
 * Valida que un identificador numérico sea un entero positivo.
 * Lanza un Error descriptivo si no es válido para evitar llamadas rotas a la API.
 */

export const validarId = (id: number, etiqueta = "ID"): number => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiClientError(`El ${etiqueta} no es válido.`, { status: 400 });
  }
  return id;
};
