import {
  esPartidoJugado,
  formatearInstanciaEnfrentamiento,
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

export function ListaEnfrentamientosFase({
  enfrentamientos,
  puedeEditar = false,
  cargando = false,
  onSeleccionarPartido,
}: ListaEnfrentamientosFaseProps) {
  const {
    instanciaSeleccionada,
    setInstanciaSeleccionada,
    filtroEstado,
    setFiltroEstado,
    instanciasDisponibles,
    gruposPorInstancia,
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
          {gruposPorInstancia.map(([clave, partidos]) => (
            <div key={clave} className="space-y-2">
              <h4 className="text-sm font-semibold uppercase tracking-wide">
                {formatearInstanciaEnfrentamiento(
                  partidos[0]?.instancia ?? null,
                )}
              </h4>

              <div className="divide-y rounded-lg border">
                {partidos.map((partido) => {
                  const jugado = esPartidoJugado(partido);
                  const equiposListos =
                    partido.equipoAId !== null && partido.equipoBId !== null;
                  const nombreA =
                    partido.equipoA?.nombre ??
                    `Equipo #${partido.equipoAId ?? "-"}`;
                  const nombreB =
                    partido.equipoB?.nombre ??
                    `Equipo #${partido.equipoBId ?? "-"}`;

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
                            {partido.ganadorId === null ? "Empate" : "Jugado"}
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
                          {jugado ? "Editar resultado" : "Cargar resultado"}
                        </button>
                      )}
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
