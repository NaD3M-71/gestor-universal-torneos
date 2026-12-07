import { useMemo } from "react";
import type { FilaPosicion } from "../types/fase.types";

export function useTablaPosiciones(filas: FilaPosicion[]) {
  const grupos = useMemo(() => {
    const mapa = new Map<number | null, FilaPosicion[]>();
    for (const fila of filas) {
      const key = fila.grupo ?? null;
      const lista = mapa.get(key) ?? [];
      lista.push(fila);
      mapa.set(key, lista);
    }
    return [...mapa.entries()].sort(([a], [b]) => (a ?? 0) - (b ?? 0));
  }, [filas]);

  const tieneGrupos = useMemo(
    () => grupos.some(([grupoId]) => grupoId !== null),
    [grupos],
  );

  return {
    grupos,
    tieneGrupos,
  };
}
