import { useState } from "react";
import { TablaPosicionesFase } from "@features/fases/components/TablaPosicionesFase";
import { CuadroEliminacionFase } from "@features/fases/components/CuadroEliminacionFase";
import { ListaEnfrentamientosFase } from "@features/enfrentamientos/components/ListaEnfrentamientosFase";
import { useVistaPublicaTorneo } from "../hooks/useVistaPublicaTorneo";

export interface FixtureViewProps {
  torneoId: number;
  onVolver?: () => void;
}

type PestanaPublicaPuntos = "enfrentamientos" | "posiciones";

export function FixtureView({ torneoId, onVolver }: FixtureViewProps) {
  const [pestanaActiva, setPestanaActiva] =
    useState<PestanaPublicaPuntos>("enfrentamientos");

  const {
    torneo,
    isLoading,
    isError,
    error,
    refetch,
    fasesOrdenadas,
    faseActual,
    setFaseSeleccionadaId,
    esEliminacion,
    faseYaEmpezo,
  } = useVistaPublicaTorneo(torneoId);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl p-6">
        <div className="rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-sm text-grafito/75 shadow-sm">
          Cargando vista pública del torneo...
        </div>
      </div>
    );
  }

  if (isError || !torneo) {
    return (
      <div className="mx-auto w-full max-w-6xl p-6">
        <div className="space-y-4 rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-grafito shadow-sm">
          <div className="space-y-1">
            <span className="inline-flex rounded-full border border-peligro/30 bg-peligro/15 px-2.5 py-0.5 text-xs font-semibold text-peligro">
              Vista pública no disponible
            </span>
            <h2 className="text-xl font-bold text-grafito">
              {error instanceof Error
                ? error.message
                : "No se pudo encontrar el torneo público."}
            </h2>
            <p className="text-sm text-grafito/75">
              Verificá el enlace o volvé al inicio para explorar torneos activos
              o finalizados.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-lg bg-azulAcero px-4 py-2 text-sm font-semibold text-neutroClaro transition hover:opacity-95"
            >
              Reintentar
            </button>
            {onVolver && (
              <button
                type="button"
                onClick={onVolver}
                className="rounded-lg border border-grafito/20 bg-neutroClaro px-4 py-2 text-sm font-medium text-grafito transition hover:bg-grafito/5"
              >
                Volver al inicio
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 text-neutroClaro">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-neutroClaro/15 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-neutroClaro">
              {torneo.nombre}
            </h1>
            <span className="rounded-full border border-neutroClaro/20 bg-neutroClaro/10 px-2.5 py-0.5 text-xs font-semibold capitalize text-neutroClaro">
              {torneo.estado.replaceAll("_", " ")}
            </span>
          </div>
          {torneo.descripcion && (
            <p className="text-sm text-neutroClaro/75">{torneo.descripcion}</p>
          )}
          <div className="flex flex-wrap gap-3 pt-1 text-xs text-neutroClaro/75">
            <span>Formato: {torneo.formato.replaceAll("_", " ")}</span>
            <span>·</span>
            <span>
              Puntuación: {torneo.sistemaPuntuacion.replaceAll("_", " ")}
            </span>
            <span>·</span>
            <span>{torneo.cantidadParticipantes} equipos</span>
          </div>
        </div>

        {onVolver && (
          <button
            type="button"
            onClick={onVolver}
            className="rounded-lg border border-neutroClaro/25 px-4 py-2 text-sm font-medium text-neutroClaro transition hover:bg-neutroClaro/10"
          >
            Volver
          </button>
        )}
      </header>

      {torneo.estado === "finalizado" && torneo.campeon && (
        <div className="rounded-xl border border-dorado/60 bg-neutroClaro p-4 text-grafito shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-azulAcero">
            Torneo finalizado
          </p>
          <p className="mt-0.5 text-lg font-bold">
            🥇 Campeón: {torneo.campeon.nombre}
          </p>
        </div>
      )}

      {fasesOrdenadas.length > 0 && (
        <nav className="flex flex-wrap gap-2" aria-label="Fases del torneo">
          {fasesOrdenadas.map((fase) => {
            const seleccionada = fase.id === faseActual?.id;
            return (
              <button
                key={fase.id}
                type="button"
                onClick={() => setFaseSeleccionadaId(fase.id)}
                className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                  seleccionada
                    ? "border-azulAcero bg-azulAcero text-neutroClaro shadow-xs"
                    : "border-neutroClaro/20 bg-neutroClaro/5 text-neutroClaro/85 hover:bg-neutroClaro/12"
                }`}
              >
                Fase {fase.orden}: {fase.tipo}{" "}
                <span className="ml-1 text-xs opacity-80">({fase.estado})</span>
              </button>
            );
          })}
        </nav>
      )}

      {!faseActual ? (
        <div className="w-full rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-sm text-grafito/75 shadow-sm">
          Este torneo aún no tiene fases publicadas.
        </div>
      ) : !faseYaEmpezo ? (
        <div className="w-full rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-sm text-grafito/75 shadow-sm">
          Esta fase aún está pendiente de inicio.
        </div>
      ) : esEliminacion ? (
        <section className="w-full space-y-4">
          <h2 className="text-lg font-bold text-neutroClaro">
            Cuadro de eliminación
          </h2>
          <CuadroEliminacionFase
            bracket={faseActual.bracket ?? undefined}
            faseId={faseActual.id}
            puedeEditar={false}
          />
        </section>
      ) : (
        <section className="w-full space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutroClaro/15 pb-3">
            <div className="flex gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={pestanaActiva === "posiciones"}
                onClick={() => setPestanaActiva("posiciones")}
                className={`rounded-lg border px-3.5 py-1.5 text-sm font-semibold transition ${
                  pestanaActiva === "posiciones"
                    ? "border-azulAcero bg-azulAcero text-neutroClaro shadow-xs"
                    : "border-neutroClaro/20 bg-neutroClaro/5 text-neutroClaro/85 hover:bg-neutroClaro/12"
                }`}
              >
                Tabla de posiciones
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pestanaActiva === "enfrentamientos"}
                onClick={() => setPestanaActiva("enfrentamientos")}
                className={`rounded-lg border px-3.5 py-1.5 text-sm font-semibold transition ${
                  pestanaActiva === "enfrentamientos"
                    ? "border-azulAcero bg-azulAcero text-neutroClaro shadow-xs"
                    : "border-neutroClaro/20 bg-neutroClaro/5 text-neutroClaro/85 hover:bg-neutroClaro/12"
                }`}
              >
                Fixture y resultados
              </button>
            </div>
          </div>

          {pestanaActiva === "posiciones" ? (
            <TablaPosicionesFase
              filas={faseActual.posiciones ?? []}
              lineaDeCorte={faseActual.lineaDeCorte}
              comentarioDesempate={faseActual.comentarioDesempate}
            />
          ) : (
            <ListaEnfrentamientosFase
              enfrentamientos={faseActual.enfrentamientos ?? []}
              puedeEditar={false}
            />
          )}
        </section>
      )}
    </div>
  );
}
