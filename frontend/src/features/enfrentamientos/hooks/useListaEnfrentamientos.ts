import { useMemo, useState } from "react";
import type { Enfrentamiento } from "../types/enfrentamiento.types";

export type FiltroEstadoPartido = "todos" | "pendientes" | "jugados";

interface InfoInstancia {
  claveGrupo: string;
  etiquetaGrupo: string | null;
  ordenGrupo: number;
  claveFecha: string;
  etiquetaFecha: string;
  ordenFecha: number;
}

/**
 * Extrae información de fecha/instancia y grupo a partir de `instancia`
 * (por ejemplo, `"grupo_1_fecha_2"` -> Fecha 2, Grupo 1; `"fecha_1"` -> Fecha 1).
 */
const parsearInstancia = (instancia: string | null): InfoInstancia => {
  if (!instancia) {
    return {
      claveGrupo: "sin_grupo",
      etiquetaGrupo: null,
      ordenGrupo: 999,
      claveFecha: "general",
      etiquetaFecha: "Partidos",
      ordenFecha: 999,
    };
  }

  const matchGrupoFecha = instancia.match(/^grupo_(\d+)_fecha_(\d+)$/);
  if (matchGrupoFecha) {
    const numGrupo = Number(matchGrupoFecha[1]);
    const numFecha = Number(matchGrupoFecha[2]);
    return {
      claveGrupo: `grupo_${numGrupo}`,
      etiquetaGrupo: `Grupo ${numGrupo}`,
      ordenGrupo: numGrupo,
      claveFecha: `fecha_${numFecha}`,
      etiquetaFecha: `Fecha ${numFecha}`,
      ordenFecha: numFecha,
    };
  }

  const matchFecha = instancia.match(/^fecha_(\d+)$/);
  if (matchFecha) {
    const numFecha = Number(matchFecha[1]);
    return {
      claveGrupo: "sin_grupo",
      etiquetaGrupo: null,
      ordenGrupo: 999,
      claveFecha: `fecha_${numFecha}`,
      etiquetaFecha: `Fecha ${numFecha}`,
      ordenFecha: numFecha,
    };
  }

  const etiquetaFormateada = instancia
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letra) => letra.toUpperCase());

  return {
    claveGrupo: "sin_grupo",
    etiquetaGrupo: null,
    ordenGrupo: 999,
    claveFecha: instancia,
    etiquetaFecha: etiquetaFormateada,
    ordenFecha: 500,
  };
};

/**
 * Transforma un identificador crudo de instancia (ej. `"grupo_1_fecha_2"` o
 * `"cuartos_de_final"`) en una etiqueta legible para el usuario.
 */
export const formatearInstanciaEnfrentamiento = (
  instancia: string | null,
): string => {
  const info = parsearInstancia(instancia);
  if (info.etiquetaGrupo) {
    return `${info.etiquetaFecha} · ${info.etiquetaGrupo}`;
  }
  return info.etiquetaFecha;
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

export interface SeccionFechaGrupo {
  clave: string;
  titulo: string;
  partidos: Enfrentamiento[];
}

export interface GrupoFechaEnfrentamientos {
  claveFecha: string;
  etiquetaFecha: string;
  secciones: SeccionFechaGrupo[];
}

/**
 * Hook que gestiona los filtros por fecha/instancia y estado del partido,
 * y agrupa los partidos en orden cronológico por fecha (y dentro de cada fecha,
 * por grupo) para facilitar la carga jornada a jornada.
 */
export function useListaEnfrentamientos(enfrentamientos: Enfrentamiento[]) {
  // "todas" indica que no se restringe por fecha o instancia
  const [instanciaSeleccionada, setInstanciaSeleccionada] =
    useState<string>("todas");
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstadoPartido>("todos");

  // Opciones del selector agrupadas por fecha en orden cronológico.
  const instanciasDisponibles = useMemo(() => {
    const vistas = new Map<
      string,
      {
        valor: string;
        etiqueta: string;
        ordenFecha: number;
        ordenGrupo: number;
      }
    >();

    for (const partido of enfrentamientos) {
      const clave = partido.instancia ?? "general";
      if (!vistas.has(clave)) {
        const info = parsearInstancia(partido.instancia);
        vistas.set(clave, {
          valor: clave,
          etiqueta: formatearInstanciaEnfrentamiento(partido.instancia),
          ordenFecha: info.ordenFecha,
          ordenGrupo: info.ordenGrupo,
        });
      }
    }

    return [...vistas.values()]
      .sort(
        (a, b) => a.ordenFecha - b.ordenFecha || a.ordenGrupo - b.ordenGrupo,
      )
      .map(({ valor, etiqueta }) => ({ valor, etiqueta }));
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

  // Agrupa primero por Fecha (en orden cronológico) y dentro de cada Fecha
  // por Grupo (Grupo 1, Grupo 2, ...).
  const gruposCronologicos = useMemo<GrupoFechaEnfrentamientos[]>(() => {
    const mapaFechas = new Map<
      string,
      {
        claveFecha: string;
        etiquetaFecha: string;
        ordenFecha: number;
        mapaSecciones: Map<
          string,
          {
            clave: string;
            titulo: string;
            ordenGrupo: number;
            partidos: Enfrentamiento[];
          }
        >;
      }
    >();

    for (const partido of enfrentamientosFiltrados) {
      const info = parsearInstancia(partido.instancia);
      let fechaEntry = mapaFechas.get(info.claveFecha);

      if (!fechaEntry) {
        fechaEntry = {
          claveFecha: info.claveFecha,
          etiquetaFecha: info.etiquetaFecha,
          ordenFecha: info.ordenFecha,
          mapaSecciones: new Map(),
        };
        mapaFechas.set(info.claveFecha, fechaEntry);
      }

      const claveSeccion = `${info.claveFecha}_${info.claveGrupo}`;
      let seccionEntry = fechaEntry.mapaSecciones.get(claveSeccion);

      if (!seccionEntry) {
        seccionEntry = {
          clave: claveSeccion,
          titulo: info.etiquetaGrupo ?? info.etiquetaFecha,
          ordenGrupo: info.ordenGrupo,
          partidos: [],
        };
        fechaEntry.mapaSecciones.set(claveSeccion, seccionEntry);
      }

      seccionEntry.partidos.push(partido);
    }

    return [...mapaFechas.values()]
      .sort((a, b) => a.ordenFecha - b.ordenFecha)
      .map((fecha) => ({
        claveFecha: fecha.claveFecha,
        etiquetaFecha: fecha.etiquetaFecha,
        secciones: [...fecha.mapaSecciones.values()]
          .sort((a, b) => a.ordenGrupo - b.ordenGrupo)
          .map(({ clave, titulo, partidos }) => ({
            clave,
            titulo,
            partidos,
          })),
      }));
  }, [enfrentamientosFiltrados]);

  return {
    instanciaSeleccionada,
    setInstanciaSeleccionada,
    filtroEstado,
    setFiltroEstado,
    instanciasDisponibles,
    gruposCronologicos,
    totalFiltrados: enfrentamientosFiltrados.length,
  };
}
