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

interface UseListaEnfrentamientosOpciones {
  puedeEditar?: boolean;
}

/**
 * Hook que gestiona los filtros por fecha/instancia y estado del partido,
 * y agrupa los partidos en orden cronológico por fecha (y dentro de cada fecha,
 * por grupo) para facilitar la carga jornada a jornada.
 */
export function useListaEnfrentamientos(
  enfrentamientos: Enfrentamiento[],
  { puedeEditar = true }: UseListaEnfrentamientosOpciones = {},
) {
  const {
    fechasDisponibles,
    fechaActualClave,
    firmaLista,
    cantidadPendientes,
    cantidadJugados,
    opcionesEstado,
  } = useMemo(() => {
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
    let pendientes = 0;
    let jugados = 0;

    for (const partido of enfrentamientos) {
      ids.push(partido.id);
      const info = parsearInstancia(partido.instancia);
      const jugado = esPartidoJugado(partido);
      if (jugado) {
        jugados += 1;
      } else {
        pendientes += 1;
      }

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

    const opciones: Array<[FiltroEstadoPartido, string]> = [["todos", "Todos"]];
    if (pendientes > 0) {
      opciones.push(["pendientes", "Pendientes"]);
    }
    if (jugados > 0) {
      opciones.push(["jugados", "Jugados"]);
    }

    return {
      fechasDisponibles: ordenadas.map(({ valor, etiqueta }) => ({
        valor,
        etiqueta,
      })),
      fechaActualClave: fechaActual,
      firmaLista: ids.join(","),
      cantidadPendientes: pendientes,
      cantidadJugados: jugados,
      opcionesEstado: opciones,
    };
  }, [enfrentamientos]);

  const [estadoSeleccionado, setEstadoSeleccionado] = useState<{
    firma: string;
    valor: FiltroEstadoPartido;
  } | null>(null);

  const setFiltroEstado = (valor: FiltroEstadoPartido) => {
    setEstadoSeleccionado({ firma: firmaLista, valor });
  };

  const filtroEfectivo = useMemo<FiltroEstadoPartido>(() => {
    const base: FiltroEstadoPartido =
      estadoSeleccionado && estadoSeleccionado.firma === firmaLista
        ? estadoSeleccionado.valor
        : puedeEditar && cantidadPendientes > 0
          ? "pendientes"
          : "todos";

    if (base === "pendientes" && cantidadPendientes === 0) {
      return "todos";
    }
    if (base === "jugados" && cantidadJugados === 0) {
      return "todos";
    }
    return base;
  }, [
    estadoSeleccionado,
    firmaLista,
    puedeEditar,
    cantidadPendientes,
    cantidadJugados,
  ]);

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

  const enfrentamientosFiltrados = useMemo(() => {
    return enfrentamientos.filter((partido) => {
      const claveFecha = parsearInstancia(partido.instancia).claveFecha;
      if (instanciaEfectiva !== "todas" && claveFecha !== instanciaEfectiva) {
        return false;
      }

      const jugado = esPartidoJugado(partido);
      if (filtroEfectivo === "pendientes" && jugado) {
        return false;
      }
      if (filtroEfectivo === "jugados" && !jugado) {
        return false;
      }

      return true;
    });
  }, [enfrentamientos, instanciaEfectiva, filtroEfectivo]);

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
    filtroEstado: filtroEfectivo,
    setFiltroEstado,
    instanciasDisponibles: fechasDisponibles,
    gruposCronologicos,
    totalFiltrados: enfrentamientosFiltrados.length,
    cantidadPendientes,
    cantidadJugados,
    hayFiltroEstado: cantidadPendientes > 0 && cantidadJugados > 0,
    opcionesEstado,
  };
}
