import { TablaPosicionesFase } from "@features/fases/components/TablaPosicionesFase";
import { CuadroEliminacionFase } from "@features/fases/components/CuadroEliminacionFase";
import { PanelDesempateYCierre } from "@features/fases/components/PanelDesempateYCierre";
import { ListaEnfrentamientosFase } from "@features/enfrentamientos/components/ListaEnfrentamientosFase";
import { ModalCargarResultado } from "@features/enfrentamientos/components/ModalCargarResultado";
import { useGestionTorneo } from "../hooks/useGestionTorneo";

export interface GestionTorneoViewProps {
  torneoId: number;
  onVolver?: () => void;
}

/**
 * Vista principal de gestión de un torneo: coordina selección de fase,
 * visualización de posiciones/enfrentamientos o cuadro eliminatorio,
 * cierre/desempates y modal de carga de resultados.
 */
export function GestionTorneoView({
  torneoId,
  onVolver,
}: GestionTorneoViewProps) {
  // Concentra consultas, mutaciones y estados de UI en el hook `useGestionTorneo`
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

  // Estado inicial de carga del torneo
  if (cargandoTorneo) {
    return <div className="p-6 text-sm opacity-75">Cargando torneo...</div>;
  }

  // Estado de error o torneo inexistente
  if (errorTorneo || !torneo) {
    return (
      <div className="space-y-3 p-6">
        <p className="text-sm text-red-600">
          {errorTorneo?.message ?? "No se pudo cargar el torneo."}
        </p>
        {onVolver && (
          <button
            type="button"
            onClick={onVolver}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Volver
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      {/* Encabezado del torneo con estado y botón para volver al listado */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{torneo.nombre}</h1>
            <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-xs font-medium">
              {torneo.estado}
            </span>
          </div>
          {torneo.descripcion && (
            <p className="text-sm opacity-75">{torneo.descripcion}</p>
          )}
        </div>

        {onVolver && (
          <button
            type="button"
            onClick={onVolver}
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-black/5"
          >
            Volver a torneos
          </button>
        )}
      </header>

      {/* Banner destacado cuando el torneo concluyó y tiene campeón asignado */}
      {torneo.estado === "finalizado" && torneo.campeon && (
        <div className="rounded-xl border border-emerald-500/50 bg-emerald-500/10 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Torneo finalizado
          </p>
          <p className="text-lg font-bold">Campeón: {torneo.campeon.nombre}</p>
        </div>
      )}

      {/* Selector de pestañas/botones para cambiar entre las fases ordenadas del torneo */}
      {fasesOrdenadas.length > 0 && (
        <nav className="flex flex-wrap gap-2" aria-label="Fases del torneo">
          {fasesOrdenadas.map((fase) => {
            const seleccionada = fase.id === faseActual?.id;
            return (
              <button
                key={fase.id}
                type="button"
                onClick={() => setFaseSeleccionadaId(fase.id)}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                  seleccionada
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "hover:bg-black/5"
                }`}
              >
                Fase {fase.orden}: {fase.tipo}{" "}
                <span className="ml-1 text-xs opacity-80">({fase.estado})</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Contenido principal según el estado de la fase seleccionada y su modalidad */}
      {!faseActual ? (
        <div className="rounded-xl border p-6 text-sm opacity-75">
          Este torneo no tiene fases configuradas.
        </div>
      ) : !faseYaEmpezo ? (
        <div className="rounded-xl border p-6 text-sm opacity-75">
          Esta fase aún está pendiente: se activará cuando se cierre la fase
          anterior.
        </div>
      ) : esEliminacion ? (
        <section className="space-y-4">
          <h2 className="text-lg font-bold">Cuadro de eliminación</h2>
          <CuadroEliminacionFase
            bracket={bracketQuery.data}
            faseId={faseActual.id}
            puedeEditar={esFaseActiva}
            cargando={bracketQuery.isLoading}
            onSeleccionarPartido={abrirModalResultado}
          />
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="space-y-4 lg:col-span-6">
            <h2 className="text-lg font-bold">Tabla de posiciones</h2>
            <TablaPosicionesFase
              filas={posicionesQuery.data?.posiciones ?? []}
              lineaDeCorte={faseActual.lineaDeCorte}
              comentarioDesempate={
                posicionesQuery.data?.comentarioDesempate ??
                faseActual.comentarioDesempate
              }
              cargando={posicionesQuery.isLoading}
            />
          </section>

          <section className="space-y-4 lg:col-span-6">
            <h2 className="text-lg font-bold">Enfrentamientos</h2>
            <ListaEnfrentamientosFase
              enfrentamientos={enfrentamientosQuery.data?.enfrentamientos ?? []}
              puedeEditar={esFaseActiva}
              cargando={enfrentamientosQuery.isLoading}
              onSeleccionarPartido={(enfrentamiento) =>
                abrirModalResultado(enfrentamiento, "puntos")
              }
            />
          </section>
        </div>
      )}

      {/* Panel de desempates y cierre de fase (solo cuando hay fase activa) */}
      {faseActual && esFaseActiva && (
        <PanelDesempateYCierre
          esFaseActiva={esFaseActiva}
          esEliminacion={esEliminacion}
          hayPartidosPendientes={hayPartidosPendientes}
          datosEmpates={empatesQuery.data}
          cargandoEmpates={empatesQuery.isLoading}
          resolviendoDesempate={resolviendoDesempate}
          cerrandoFase={cerrandoFase}
          esUltimaFase={esUltimaFase}
          onResolverDesempate={handleResolverDesempate}
          onCerrarFase={handleCerrarFase}
        />
      )}

      {/* Modal compartido para cargar o editar resultados de partidos */}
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
