import { useMemo, useState } from "react";
import type { Enfrentamiento } from "../types/enfrentamiento.types";

export type FiltroEstadoPartido = "todos" | "pendientes" | "jugados";

/**
 * Transforma un identificador crudo de instancia (ej. "grupo_1_fecha_2" o
 * "cuartos_de_final") en una etiqueta legible para el usuario.
 */
export const formatearInstanciaEnfrentamiento = (
  instancia: string | null,
): string => {
  // Si no hay instancia definida, se usa un título genérico
  if (!instancia) {
    return "Partidos";
  }

  return instancia
    .replace(/^grupo_(\d+)_fecha_(\d+)$/, "Grupo $1 · Fecha $2") // Patrón específico para fases de grupos con fecha
    .replace(/^fecha_(\d+)$/, "Fecha $1") // Patrón para fechas de liga o fases sin grupo
    .replace(/_/g, " ") // Convierte guiones bajos restantes en espacios
    .replace(/\b\w/g, (letra) => letra.toUpperCase()); // Pone en mayúscula la inicial de cada palabra
};

/**
 * Determina si un enfrentamiento ya fue disputado. Prioriza el booleano
 * `jugado` si viene informado y, si no, infiere por ganador o marcadores.
 */
export const esPartidoJugado = (partido: Enfrentamiento): boolean => {
  if (typeof partido.jugado === "boolean") {
    return partido.jugado;
  }
  return (
    partido.ganadorId !== null ||
    (partido.resultadoA !== null && partido.resultadoB !== null)
  );
};

/**
 * Hook que gestiona el estado de filtros (instancia y estado del partido),
 * genera las opciones de instancia disponibles, filtra los partidos y los
 * agrupa por instancia manteniendo su orden de aparición.
 */
export function useListaEnfrentamientos(enfrentamientos: Enfrentamiento[]) {
  // "todas" indica que no se restringe por fecha o instancia
  const [instanciaSeleccionada, setInstanciaSeleccionada] =
    useState<string>("todas");
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstadoPartido>("todos");

  // Arma las opciones del selector sin duplicar instancias, respetando el orden original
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

  // Filtramos los enfrentamientos: aplica primero el filtro de instancia y luego el de estado (pendientes / jugados)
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

  // Agrupamos los partidos ya filtrados en pares `[claveInstancia, Enfrentamiento[]]`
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
