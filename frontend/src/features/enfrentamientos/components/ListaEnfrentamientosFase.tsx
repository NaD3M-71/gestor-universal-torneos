import { obtenerIdEquipo } from "../hooks/useFormularioResultado";
import {
  esPartidoJugado,
  useListaEnfrentamientos,
} from "../hooks/useListaEnfrentamientos";
import type { Enfrentamiento } from "../types/enfrentamiento.types";

export interface ListaEnfrentamientosFaseProps {
  enfrentamientos: Enfrentamiento[];
  puedeEditar?: boolean;
  cargando?: boolean;
  onSeleccionarPartido?: (enfrentamiento: Enfrentamiento) => void;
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
    hayFiltroEstado,
    opcionesEstado,
  } = useListaEnfrentamientos(enfrentamientos, { puedeEditar });

  if (cargando) {
    return (
      <div className="w-full rounded-xl border border-grafito/15 bg-neutroClaro p-4 text-sm text-grafito/75 shadow-sm">
        Cargando enfrentamientos...
      </div>
    );
  }

  if (enfrentamientos.length === 0) {
    return (
      <div className="w-full rounded-xl border border-grafito/15 bg-neutroClaro p-4 text-sm text-grafito/75 shadow-sm">
        No hay enfrentamientos generados para esta fase.
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {instanciasDisponibles.length > 1 && (
          <select
            aria-label="Filtrar por fecha"
            value={instanciaSeleccionada}
            onChange={(e) => setInstanciaSeleccionada(e.target.value)}
            className="rounded-lg border border-grafito/20 bg-neutroClaro px-3 py-1.5 text-xs font-semibold text-grafito shadow-xs"
          >
            <option value="todas">Todas las fechas</option>
            {instanciasDisponibles.map((op) => (
              <option key={op.valor} value={op.valor}>
                {op.etiqueta}
              </option>
            ))}
          </select>
        )}

        {hayFiltroEstado && (
          <div className="flex rounded-lg border border-neutroClaro/20 bg-neutroClaro/10 p-0.5 text-xs">
            {opcionesEstado.map(([valor, etiqueta]) => (
              <button
                key={valor}
                type="button"
                onClick={() => setFiltroEstado(valor)}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  filtroEstado === valor
                    ? "bg-azulAcero text-neutroClaro shadow-xs"
                    : "text-neutroClaro/80 hover:bg-neutroClaro/10 hover:text-neutroClaro"
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </div>
        )}
      </div>

      {totalFiltrados === 0 ? (
        <div className="w-full rounded-xl border border-grafito/15 bg-neutroClaro p-4 text-sm text-grafito/75 shadow-sm">
          No hay enfrentamientos que coincidan con el filtro seleccionado.
        </div>
      ) : (
        <div className="space-y-6">
          {gruposCronologicos.map((bloqueFecha) => (
            <div key={bloqueFecha.claveFecha} className="space-y-3">
              <h3 className="border-b border-neutroClaro/15 pb-1.5 text-sm font-bold uppercase tracking-wider text-neutroClaro">
                {bloqueFecha.etiquetaFecha}
              </h3>

              <div className="space-y-4">
                {bloqueFecha.secciones.map((seccion) => {
                  const mostrarSubtituloGrupo =
                    seccion.titulo !== bloqueFecha.etiquetaFecha;

                  return (
                    <div key={seccion.clave} className="space-y-2">
                      {mostrarSubtituloGrupo && (
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-neutroClaro/80">
                          {seccion.titulo}
                        </h4>
                      )}

                      <div className="divide-y divide-grafito/10 overflow-hidden rounded-xl border border-grafito/15 bg-neutroClaro text-grafito shadow-sm">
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
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-grafito/4"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={
                                    partido.ganadorId === partido.equipoAId &&
                                    partido.equipoAId !== null
                                      ? "font-bold text-grafito"
                                      : "text-grafito"
                                  }
                                >
                                  {nombreA}
                                </span>

                                <span className="rounded bg-grafito/8 px-2 py-0.5 font-mono text-xs font-semibold text-grafito">
                                  {partido.resultadoA !== null &&
                                  partido.resultadoB !== null
                                    ? `${partido.resultadoA} - ${partido.resultadoB}`
                                    : "vs"}
                                </span>

                                <span
                                  className={
                                    partido.ganadorId === partido.equipoBId &&
                                    partido.equipoBId !== null
                                      ? "font-bold text-grafito"
                                      : "text-grafito"
                                  }
                                >
                                  {nombreB}
                                </span>

                                {jugado ? (
                                  <span className="rounded-full border border-verdeVictoria/30 bg-verdeVictoria/15 px-2.5 py-0.5 text-xs font-semibold text-verdeVictoria">
                                    {partido.ganadorId === null
                                      ? "Empate"
                                      : "Jugado"}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-grafito/8 px-2.5 py-0.5 text-xs font-medium text-grafito/70">
                                    Pendiente
                                  </span>
                                )}

                                {partido.comentario && (
                                  <span className="text-xs italic text-grafito/70">
                                    ({partido.comentario})
                                  </span>
                                )}
                              </div>

                              {puedeEditar &&
                                equiposListos &&
                                onSeleccionarPartido && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onSeleccionarPartido(partido)
                                    }
                                    className="rounded-lg border border-azulAcero/30 bg-azulAcero/10 px-3 py-1.5 text-xs font-semibold text-azulAcero transition hover:bg-azulAcero/20"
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
