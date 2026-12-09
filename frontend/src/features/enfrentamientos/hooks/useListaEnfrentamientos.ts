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
  // Por defecto mostramos `"pendientes"` para agilizar la carga de resultados de la jornada
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstadoPartido>("pendientes");

  // Recorre los enfrentamientos una sola vez para obtener:
  // 1) Las fechas únicas ordenadas cronológicamente para el `<select>`.
  // 2) `fechaActualClave`: primera fecha que tenga al menos un partido sin jugar.
  // 3) `firmaLista`: identificador del lote actual de partidos (cambia al cambiar de fase o recargar).
  const { fechasDisponibles, fechaActualClave, firmaLista } = useMemo(() => {
    const mapaFechas = new Map<
      string,
      {
        valor: string;
        etiqueta: string;
        ordenFecha: number;
        tienePendientes: boolean;
      }
    >();

    const ids: number[] = [];

    for (const partido of enfrentamientos) {
      ids.push(partido.id);
      const info = parsearInstancia(partido.instancia);
      const jugado = esPartidoJugado(partido);
      const actual = mapaFechas.get(info.claveFecha);

      if (!actual) {
        mapaFechas.set(info.claveFecha, {
          valor: info.claveFecha,
          etiqueta: info.etiquetaFecha,
          ordenFecha: info.ordenFecha,
          tienePendientes: !jugado,
        });
      } else if (!jugado) {
        // Si cualquier partido de esa fecha sigue pendiente, marcamos la fecha como activa/pendiente
        actual.tienePendientes = true;
      }
    }

    const ordenadas = [...mapaFechas.values()].sort(
      (a, b) => a.ordenFecha - b.ordenFecha,
    );

    const primeraConPendientes = ordenadas.find((f) => f.tienePendientes);
    const fechaActual =
      primeraConPendientes?.valor ??
      ordenadas[ordenadas.length - 1]?.valor ??
      "todas";

    return {
      fechasDisponibles: ordenadas.map(({ valor, etiqueta }) => ({
        valor,
        etiqueta,
      })),
      fechaActualClave: fechaActual,
      firmaLista: ids.join(","),
    };
  }, [enfrentamientos]);

  // Guarda la selección manual asociada a la `firmaLista` en la que se eligió.
  const [seleccionManual, setSeleccionManual] = useState<{
    firma: string;
    valor: string;
  } | null>(null);

  const setInstanciaSeleccionada = (valor: string) => {
    setSeleccionManual({ firma: firmaLista, valor });
  };

  // Resuelve qué fecha aplicar: si no hubo elección manual para esta lista de partidos,
  // cae automáticamente en `fechaActualClave`.
  const instanciaEfectiva = useMemo(() => {
    if (!seleccionManual || seleccionManual.firma !== firmaLista) {
      return fechaActualClave;
    }
    if (seleccionManual.valor === "todas") {
      return "todas";
    }
    const existeEnFechas = fechasDisponibles.some(
      (f) => f.valor === seleccionManual.valor,
    );
    return existeEnFechas ? seleccionManual.valor : fechaActualClave;
  }, [seleccionManual, firmaLista, fechaActualClave, fechasDisponibles]);

  // Filtra primero por fecha (abarcando todos los grupos de esa fecha) y luego por estado
  const enfrentamientosFiltrados = useMemo(() => {
    return enfrentamientos.filter((partido) => {
      const claveFecha = parsearInstancia(partido.instancia).claveFecha;
      if (instanciaEfectiva !== "todas" && claveFecha !== instanciaEfectiva) {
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
  }, [enfrentamientos, instanciaEfectiva, filtroEstado]);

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
    instanciaSeleccionada: instanciaEfectiva,
    setInstanciaSeleccionada,
    filtroEstado,
    setFiltroEstado,
    instanciasDisponibles: fechasDisponibles,
    gruposCronologicos,
    totalFiltrados: enfrentamientosFiltrados.length,
  };
}
