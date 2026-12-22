import { useState } from "react";
import { TablaPosicionesFase } from "@features/fases/components/TablaPosicionesFase";
import { CuadroEliminacionFase } from "@features/fases/components/CuadroEliminacionFase";
import { PanelDesempateYCierre } from "@features/fases/components/PanelDesempateYCierre";
import { ListaEnfrentamientosFase } from "@features/enfrentamientos/components/ListaEnfrentamientosFase";
import { ModalCargarResultado } from "@features/enfrentamientos/components/ModalCargarResultado";
import { useGestionTorneo } from "../hooks/useGestionTorneo";
import { EstadoError } from "@components/EstadoError";
import { ApiClientError } from "@api/handleApiError";

export interface GestionTorneoViewProps {
  torneoId: number;
  onVolver?: () => void;
}

type PestanaFasePuntos = "enfrentamientos" | "posiciones";

/**
 * Vista principal de gestión de un torneo: coordina selección de fase,
 * visualización de enfrentamientos/posiciones o cuadro eliminatorio,
 * cierre/desempates y modal de carga de resultados.
 */
export function GestionTorneoView({
  torneoId,
  onVolver,
}: GestionTorneoViewProps) {
  const [pestanaActiva, setPestanaActiva] =
    useState<PestanaFasePuntos>("enfrentamientos");

  const {
    torneo,
    cargandoTorneo,
    errorTorneo,
    fasesOrdenadas,
    faseActual,
    esEliminacion,
    esFaseActiva,
    faseYaEmpezo,
    esUltimaFase,
    posicionesQuery,
    bracketQuery,
    enfrentamientosQuery,
    empatesQuery,
    hayPartidosPendientes,
    modalPartido,
    guardandoResultado,
    resolviendoDesempate,
    cerrandoFase,
    setFaseSeleccionadaId,
    abrirModalResultado,
    cerrarModalResultado,
    handleGuardarResultado,
    handleResolverDesempate,
    handleCerrarFase,
  } = useGestionTorneo(torneoId);

  if (cargandoTorneo) {
    return (
      <div className="p-6 text-sm text-neutroClaro/75">Cargando torneo...</div>
    );
  }

  if (errorTorneo || !torneo) {
    const statusError =
      errorTorneo instanceof ApiClientError ? errorTorneo.status : undefined;
    const esSinPermiso = statusError === 403;
    const esNoEncontrado = statusError === 404;

    return (
      <EstadoError
        codigo={statusError}
        variante={esSinPermiso ? "acceso" : "error"}
        titulo={
          esSinPermiso
            ? "No tenés permiso para gestionar este torneo."
            : esNoEncontrado
              ? "Torneo no encontrado."
              : (errorTorneo?.message ?? "No se pudo cargar el torneo.")
        }
        mensaje={
          esSinPermiso
            ? "Solo el organizador del torneo puede administrar fases, desempates y resultados."
            : esNoEncontrado
              ? "El torneo no existe o fue eliminado."
              : "Ocurrió un problema al cargar la información del torneo."
        }
        textoVolver="Volver"
        onVolver={onVolver}
      />
    );
  }

  // En fases activas de puntos, el panel de desempate/cierre se muestra de forma
  // prominente cuando ya no quedan partidos pendientes (o cuando el usuario consulta posiciones).
  const mostrarPanelDesempateYCierre =
    Boolean(faseActual) &&
    esFaseActiva &&
    (!hayPartidosPendientes || pestanaActiva === "posiciones");

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6 text-neutroClaro">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutroClaro/15 pb-4">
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
        </div>

        {onVolver && (
          <button
            type="button"
            onClick={onVolver}
            className="rounded-lg border border-neutroClaro/25 px-4 py-2 text-sm font-medium text-neutroClaro transition hover:bg-neutroClaro/10"
          >
            Volver a torneos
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
        <div className="rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-sm text-grafito/75 shadow-sm">
          Este torneo no tiene fases configuradas.
        </div>
      ) : !faseYaEmpezo ? (
        <div className="rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-sm text-grafito/75 shadow-sm">
          Esta fase aún está pendiente: se activará cuando se cierre la fase
          anterior.
        </div>
      ) : esEliminacion ? (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-neutroClaro">
            Cuadro de eliminación
          </h2>
          <CuadroEliminacionFase
            bracket={bracketQuery.data}
            faseId={faseActual.id}
            puedeEditar={esFaseActiva}
            cargando={bracketQuery.isLoading}
            onSeleccionarPartido={abrirModalResultado}
          />
        </section>
      ) : (
        <section className="space-y-4">
          {/* Subpestañas para alternar entre carga de partidos y consulta de posiciones */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutroClaro/15 pb-3">
            <div
              className="flex gap-2"
              role="tablist"
              aria-label="Vista de fase"
            >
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
                Enfrentamientos
              </button>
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
            </div>

            {esFaseActiva && hayPartidosPendientes && (
              <span className="text-xs text-neutroClaro/75">
                Al completar todos los partidos se habilitarán desempates y
                cierre de fase.
              </span>
            )}
          </div>

          {pestanaActiva === "enfrentamientos" ? (
            <ListaEnfrentamientosFase
              enfrentamientos={enfrentamientosQuery.data?.enfrentamientos ?? []}
              puedeEditar={esFaseActiva}
              cargando={enfrentamientosQuery.isLoading}
              onSeleccionarPartido={(enfrentamiento) =>
                abrirModalResultado(enfrentamiento, "puntos")
              }
            />
          ) : (
            <TablaPosicionesFase
              filas={posicionesQuery.data?.posiciones ?? []}
              lineaDeCorte={faseActual.lineaDeCorte}
              comentarioDesempate={
                posicionesQuery.data?.comentarioDesempate ??
                faseActual.comentarioDesempate
              }
              cargando={posicionesQuery.isLoading}
            />
          )}
        </section>
      )}

      {mostrarPanelDesempateYCierre && faseActual && (
        <PanelDesempateYCierre
          esFaseActiva={esFaseActiva}
          esEliminacion={esEliminacion}
          hayPartidosPendientes={hayPartidosPendientes}
          datosEmpates={empatesQuery.data}
          cargandoEmpates={empatesQuery.isLoading}
          errorEmpates={empatesQuery.isError}
          resolviendoDesempate={resolviendoDesempate}
          cerrandoFase={cerrandoFase}
          esUltimaFase={esUltimaFase}
          onResolverDesempate={handleResolverDesempate}
          onCerrarFase={handleCerrarFase}
        />
      )}

      <ModalCargarResultado
        enfrentamiento={modalPartido?.enfrentamiento ?? null}
        modo={modalPartido?.modo ?? "puntos"}
        sistemaPuntuacion={torneo.sistemaPuntuacion}
        enviando={guardandoResultado}
        onCerrar={cerrarModalResultado}
        onGuardar={handleGuardarResultado}
      />
    </div>
  );
}
