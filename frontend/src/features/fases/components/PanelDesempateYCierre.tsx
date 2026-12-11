import type { EmpatesDeFase } from "../types/fase.types";
import type { ResolverDesempateDTO } from "../types/fase.types";
import { TarjetaEmpate } from "./TarjetaEmpate";

export interface PanelDesempateYCierreProps {
  esFaseActiva: boolean;
  esEliminacion: boolean;
  hayPartidosPendientes: boolean;
  datosEmpates: EmpatesDeFase | undefined;
  cargandoEmpates?: boolean;
  errorEmpates?: boolean;
  resolviendoDesempate?: boolean;
  cerrandoFase?: boolean;
  esUltimaFase?: boolean;
  onResolverDesempate: (payload: ResolverDesempateDTO) => Promise<void> | void;
  onCerrarFase: () => Promise<void> | void;
}

export function PanelDesempateYCierre({
  esFaseActiva,
  esEliminacion,
  hayPartidosPendientes,
  datosEmpates,
  cargandoEmpates = false,
  errorEmpates = false,
  resolviendoDesempate = false,
  cerrandoFase = false,
  esUltimaFase = false,
  onResolverDesempate,
  onCerrarFase,
}: PanelDesempateYCierreProps) {
  // Si la fase no está activa, no se muestran controles de desempate ni cierre
  if (!esFaseActiva) {
    return null;
  }

  // Las fases de eliminación directa no usan desempates manuales de tabla por puntos
  const empatesPendientes = !esEliminacion ? (datosEmpates?.empates ?? []) : [];
  const hayEmpatesSinResolver = empatesPendientes.length > 0;
  const empatesNoVerificados =
    !esEliminacion && (cargandoEmpates || errorEmpates || !datosEmpates);

  // Bloquea el cierre si quedan partidos pendientes, no se verificaron los
  // empates o hay empates relevantes sin resolver.
  const puedeCerrar =
    !hayPartidosPendientes && !empatesNoVerificados && !hayEmpatesSinResolver;

  return (
    <section className="space-y-4 rounded-xl border border-grafito/15 bg-neutroClaro p-4 text-grafito shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-grafito">
            Cierre y desempates de la fase
          </h3>

          {/* Mensaje guía según el estado actual de bloqueo para cerrar la fase */}
          <p className="text-xs text-grafito/75">
            {hayPartidosPendientes
              ? "Completá todos los resultados pendientes para habilitar el cierre."
              : errorEmpates
                ? "No se pudieron verificar los empates de la fase. Reintentá o recargá."
                : cargandoEmpates
                  ? "Verificando empates antes de habilitar el cierre..."
                  : hayEmpatesSinResolver
                    ? "Resolvé los empates relevantes antes de cerrar la fase."
                    : "La fase está lista para cerrarse."}
          </p>
        </div>

        <button
          type="button"
          disabled={!puedeCerrar || cerrandoFase}
          onClick={onCerrarFase}
          className="rounded-lg bg-verdeVictoria px-4 py-2 text-sm font-semibold text-neutroClaro transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {cerrandoFase
            ? "Cerrando..."
            : esUltimaFase
              ? "Cerrar fase y finalizar torneo"
              : "Cerrar fase y avanzar"}
        </button>
      </div>

      {/* Estado de carga al consultar empates de una fase de puntos */}
      {!esEliminacion && cargandoEmpates && (
        <p className="text-xs text-grafito/75">
          Verificando empates relevantes...
        </p>
      )}

      {!esEliminacion && errorEmpates && (
        <p className="text-xs font-medium text-peligro">
          Ocurrió un error al consultar los empates pendientes de esta fase.
        </p>
      )}

      {/* Renderiza una tarjeta interactiva por cada empate relevante pendiente */}
      {!hayPartidosPendientes &&
        !esEliminacion &&
        !errorEmpates &&
        hayEmpatesSinResolver && (
          <div className="space-y-3">
            {empatesPendientes.map((empate, idx) => (
              <TarjetaEmpate
                key={`${empate.grupo ?? "g"}-${empate.desdePosicion}-${empate.hastaPosicion}-${empate.equipos.map((e) => e.equipoId).join("-")}`}
                empate={empate}
                indice={idx}
                enviando={resolviendoDesempate}
                onGuardar={onResolverDesempate}
              />
            ))}
          </div>
        )}
    </section>
  );
}
