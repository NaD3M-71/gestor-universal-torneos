/**
 * Valida que un identificador numérico sea un entero positivo.
 * Lanza un Error descriptivo si no es válido para evitar llamadas rotas a la API.
 */
export function validarId(id: number, etiqueta = "ID"): asserts id is number {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`El ${etiqueta} no es válido.`);
  }
}
