/**
 * Construye la URL pública completa para visualizar un torneo en modo solo lectura.
 */
export const obtenerUrlPublicaTorneo = (torneoId: number): string => {
  const ruta = `/torneos/${torneoId}/ver`;
  if (typeof window === "undefined") {
    return ruta;
  }
  return `${window.location.origin}${ruta}`;
};

/**
 * Intenta copiar un texto al portapapeles y devuelve `true` si tuvo éxito.
 */
export const copiarAlPortapapeles = async (texto: string): Promise<boolean> => {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard.writeText !== "function"
  ) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
};

/**
 * Copia al portapapeles el enlace público correspondiente a un torneo y devuelve
 * `{ ok, url }`, evitando duplicar el armado de la URL y la llamada al portapapeles.
 */
export const copiarEnlacePublicoTorneo = async (
  torneoId: number,
): Promise<{ ok: boolean; url: string }> => {
  const url = obtenerUrlPublicaTorneo(torneoId);
  const ok = await copiarAlPortapapeles(url);
  return { ok, url };
};
