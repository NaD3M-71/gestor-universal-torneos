import { obtenerIdEquipo } from "../hooks/useFormularioResultado";
import {
  esPartidoJugado,
  useListaEnfrentamientos,
  type FiltroEstadoPartido,
} from "../hooks/useListaEnfrentamientos";
import type { Enfrentamiento } from "../types/enfrentamiento.types";

export interface ListaEnfrentamientosFaseProps {
  enfrentamientos: Enfrentamiento[];
  puedeEditar?: boolean;
  cargando?: boolean;
  onSeleccionarPartido: (enfrentamiento: Enfrentamiento) => void;
}

/**
 * Muestra los enfrentamientos de una fase agrupados por instancia/fecha,
 * con controles para filtrar por instancia y por estado (todos, pendientes, jugados).
 */
export function ListaEnfrentamientosFase({
  enfrentamientos,
  puedeEditar = false,
  cargando = false,
  onSeleccionarPartido,
}: ListaEnfrentamientosFaseProps) {
  // estados de filtro, opciones del select y partidos ya filtrados y agrupados
  const {
    instanciaSeleccionada,
    setInstanciaSeleccionada,
    filtroEstado,
    setFiltroEstado,
    instanciasDisponibles,
    gruposCronologicos,
    totalFiltrados,
  } = useListaEnfrentamientos(enfrentamientos);

  if (cargando) {
    return (
      <div className="rounded-lg border p-4 text-sm opacity-75">
        Cargando enfrentamientos...
      </div>
    );
  }

  if (enfrentamientos.length === 0) {
    return (
      <div className="rounded-lg border p-4 text-sm opacity-75">
        No hay enfrentamientos generados para esta fase.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {instanciasDisponibles.length > 1 && (
          <select
            aria-label="Filtrar por instancia o fecha"
            value={instanciaSeleccionada}
            onChange={(e) => setInstanciaSeleccionada(e.target.value)}
            className="rounded-lg border bg-white px-3 py-1.5 text-xs font-medium text-gray-900"
          >
            <option value="todas">Todas las fechas / instancias</option>
            {instanciasDisponibles.map((op) => (
              <option key={op.valor} value={op.valor}>
                {op.etiqueta}
              </option>
            ))}
          </select>
        )}

        <div className="flex rounded-lg border p-0.5 text-xs">
          {(
            [
              ["todos", "Todos"],
              ["pendientes", "Pendientes"],
              ["jugados", "Jugados"],
            ] as [FiltroEstadoPartido, string][]
          ).map(([valor, etiqueta]) => (
            <button
              key={valor}
              type="button"
              onClick={() => setFiltroEstado(valor)}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                filtroEstado === valor
                  ? "bg-blue-600 text-white"
                  : "hover:bg-black/5"
              }`}
            >
              {etiqueta}
            </button>
          ))}
        </div>
      </div>

      {totalFiltrados === 0 ? (
        <div className="rounded-lg border p-4 text-sm opacity-75">
          No hay enfrentamientos que coincidan con el filtro seleccionado.
        </div>
      ) : (
        <div className="space-y-6">
          {gruposCronologicos.map((bloqueFecha) => (
            <div key={bloqueFecha.claveFecha} className="space-y-3">
              <h3 className="border-b pb-1 text-sm font-bold uppercase tracking-wide">
                {bloqueFecha.etiquetaFecha}
              </h3>

              <div className="space-y-4">
                {bloqueFecha.secciones.map((seccion) => {
                  const mostrarSubtituloGrupo =
                    seccion.titulo !== bloqueFecha.etiquetaFecha;

                  return (
                    <div key={seccion.clave} className="space-y-2">
                      {mostrarSubtituloGrupo && (
                        <h4 className="text-xs font-semibold uppercase tracking-wider opacity-80">
                          {seccion.titulo}
                        </h4>
                      )}

                      <div className="divide-y rounded-lg border">
                        {seccion.partidos.map((partido) => {
                          const jugado = esPartidoJugado(partido);
                          const idA = obtenerIdEquipo("A", partido);
                          const idB = obtenerIdEquipo("B", partido);
                          const equiposListos = idA !== null && idB !== null;
                          const nombreA =
                            partido.equipoA?.nombre ?? `Equipo #${idA ?? "-"}`;
                          const nombreB =
                            partido.equipoB?.nombre ?? `Equipo #${idB ?? "-"}`;

                          return (
                            <div
                              key={partido.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={
                                    partido.ganadorId === partido.equipoAId &&
                                    partido.equipoAId !== null
                                      ? "font-bold"
                                      : undefined
                                  }
                                >
                                  {nombreA}
                                </span>

                                <span className="rounded bg-black/5 px-2 py-0.5 text-xs font-semibold">
                                  {partido.resultadoA !== null &&
                                  partido.resultadoB !== null
                                    ? `${partido.resultadoA} - ${partido.resultadoB}`
                                    : "vs"}
                                </span>

                                <span
                                  className={
                                    partido.ganadorId === partido.equipoBId &&
                                    partido.equipoBId !== null
                                      ? "font-bold"
                                      : undefined
                                  }
                                >
                                  {nombreB}
                                </span>

                                {jugado ? (
                                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                    {partido.ganadorId === null
                                      ? "Empate"
                                      : "Jugado"}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs opacity-70">
                                    Pendiente
                                  </span>
                                )}

                                {partido.comentario && (
                                  <span className="text-xs italic opacity-75">
                                    ({partido.comentario})
                                  </span>
                                )}
                              </div>

                              {puedeEditar && equiposListos && (
                                <button
                                  type="button"
                                  onClick={() => onSeleccionarPartido(partido)}
                                  className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-black/5"
                                >
                                  {jugado
                                    ? "Editar resultado"
                                    : "Cargar resultado"}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
