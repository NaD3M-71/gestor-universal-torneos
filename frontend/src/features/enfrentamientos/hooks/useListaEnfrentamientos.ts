import { useMemo, useState } from "react";
import type { Enfrentamiento } from "../types/enfrentamiento.types";

export type FiltroEstadoPartido = "todos" | "pendientes" | "jugados";

export const formatearInstanciaEnfrentamiento = (
  instancia: string | null,
): string => {
  if (!instancia) {
    return "Partidos";
  }
  return instancia
    .replace(/^grupo_(\d+)_fecha_(\d+)$/, "Grupo $1 · Fecha $2")
    .replace(/^fecha_(\d+)$/, "Fecha $1")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letra) => letra.toUpperCase());
};

export const esPartidoJugado = (partido: Enfrentamiento): boolean => {
  if (typeof partido.jugado === "boolean") {
    return partido.jugado;
  }
  return (
    partido.ganadorId !== null ||
    (partido.resultadoA !== null && partido.resultadoB !== null)
  );
};

export function useListaEnfrentamientos(enfrentamientos: Enfrentamiento[]) {
  const [instanciaSeleccionada, setInstanciaSeleccionada] =
    useState<string>("todas");
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstadoPartido>("todos");

  const instanciasDisponibles = useMemo(() => {
    const vistas = new Set<string>();
    const opciones: { valor: string; etiqueta: string }[] = [];

    for (const partido of enfrentamientos) {
      const clave = partido.instancia ?? "general";
      if (!vistas.has(clave)) {
        vistas.add(clave);
        opciones.push({
          valor: clave,
          etiqueta: formatearInstanciaEnfrentamiento(partido.instancia),
        });
      }
    }

    return opciones;
  }, [enfrentamientos]);

  const enfrentamientosFiltrados = useMemo(() => {
    return enfrentamientos.filter((partido) => {
      const claveInstancia = partido.instancia ?? "general";
      if (
        instanciaSeleccionada !== "todas" &&
        claveInstancia !== instanciaSeleccionada
      ) {
        return false;
      }

      const jugado = esPartidoJugado(partido);
      if (filtroEstado === "pendientes" && jugado) {
        return false;
      }
      if (filtroEstado === "jugados" && !jugado) {
        return false;
      }

      return true;
    });
  }, [enfrentamientos, instanciaSeleccionada, filtroEstado]);

  const gruposPorInstancia = useMemo(() => {
    const mapa = new Map<string, Enfrentamiento[]>();
    for (const partido of enfrentamientosFiltrados) {
      const clave = partido.instancia ?? "general";
      const lista = mapa.get(clave) ?? [];
      lista.push(partido);
      mapa.set(clave, lista);
    }
    return [...mapa.entries()];
  }, [enfrentamientosFiltrados]);

  return {
    instanciaSeleccionada,
    setInstanciaSeleccionada,
    filtroEstado,
    setFiltroEstado,
    instanciasDisponibles,
    gruposPorInstancia,
    totalFiltrados: enfrentamientosFiltrados.length,
  };
}
