import { useMemo } from "react";
import type { FilaPosicion } from "../types/fase.types";

/**
 * Hook que organiza las filas de posiciones para su renderizado en `TablaPosicionesFase`.
 *
 * Agrupación por `grupo`: En fases de tipo `grupos` las filas traen un número
 * de `grupo` y deben mostrarse en tablas separadas; en `liga` o tablas generales
 * `grupo` suele ser `null`, por lo que quedan en una única entrada.
 */

export function useTablaPosiciones(filas: FilaPosicion[]) {
  const grupos = useMemo(() => {
    const mapa = new Map<number | null, FilaPosicion[]>(); //cada key es un number (el ID del grupo) o null (sin grupo)
    for (const fila of filas) {
      const key = fila.grupo ?? null;
      const lista = mapa.get(key) ?? [];
      lista.push(fila);
      mapa.set(key, lista);
    }
    // Ordena los grupos numéricamente para mantener un orden consistente (1, 2, 3...).
    return [...mapa.entries()].sort(([a], [b]) => (a ?? 0) - (b ?? 0));
  }, [filas]);

  // Indica si existen grupos reales (distintos de `null`), lo que define si se
  // muestran títulos de grupo y si la línea de corte aplica "por grupo".
  const tieneGrupos = useMemo(
    () => grupos.some(([grupoId]) => grupoId !== null),
    [grupos],
  );

  return {
    grupos,
    tieneGrupos,
  };
}
