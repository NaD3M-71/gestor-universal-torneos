import type { EmpatesDeFase } from "../types/fase.types";
import type { ResolverDesempateDTO } from "../types/fase.types";
import { TarjetaEmpate } from "./TarjetaEmpate";

export interface PanelDesempateYCierreProps {
  esFaseActiva: boolean;
  esEliminacion: boolean;
  hayPartidosPendientes: boolean;
  datosEmpates: EmpatesDeFase | undefined;
  cargandoEmpates?: boolean;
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
  resolviendoDesempate = false,
  cerrandoFase = false,
  esUltimaFase = false,
  onResolverDesempate,
  onCerrarFase,
}: PanelDesempateYCierreProps) {
  if (!esFaseActiva) {
    return null;
  }

  const empatesPendientes = !esEliminacion ? (datosEmpates?.empates ?? []) : [];
  const hayEmpatesSinResolver = empatesPendientes.length > 0;
  const puedeCerrar = !hayPartidosPendientes && !hayEmpatesSinResolver;

  return (
    <section className="space-y-4 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">
            Cierre y desempates de la fase
          </h3>
          <p className="text-xs opacity-75">
            {hayPartidosPendientes
              ? "Completá todos los resultados pendientes para habilitar el cierre."
              : hayEmpatesSinResolver
                ? "Resolvé los empates relevantes antes de cerrar la fase."
                : "La fase está lista para cerrarse."}
          </p>
        </div>

        <button
          type="button"
          disabled={!puedeCerrar || cerrandoFase}
          onClick={onCerrarFase}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {cerrandoFase
            ? "Cerrando..."
            : esUltimaFase
              ? "Cerrar fase y finalizar torneo"
              : "Cerrar fase y avanzar"}
        </button>
      </div>

      {!esEliminacion && cargandoEmpates && (
        <p className="text-xs opacity-75">Verificando empates relevantes...</p>
      )}

      {!esEliminacion && hayEmpatesSinResolver && (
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
