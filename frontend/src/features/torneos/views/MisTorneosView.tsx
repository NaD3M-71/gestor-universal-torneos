import React from "react";
import { useMisTorneos } from "../hooks/useMisTorneos";
import { TablaTorneos } from "../components/TablaTorneos";
import { ModalDetalleTorneo } from "../components/ModalDetalleTorneo";
import type { EstadoTorneo } from "../types/torneo.types";

const PESTANAS: ReadonlyArray<{ key: EstadoTorneo; label: string }> = [
  { key: "en_curso", label: "Activos" },
  { key: "borrador", label: "Borradores" },
  { key: "finalizado", label: "Finalizados" },
  { key: "cancelado", label: "Cancelados" },
];

export const MisTorneosView: React.FC = () => {
  const {
    torneosFiltrados,
    isLoading,
    isError,
    error,
    refetch,
    pestanaActiva,
    setPestanaActiva,
    modalAbierto,
    cerrarModal,
    torneoSeleccionado,
    handleAccionTorneo,
    handleCrearTorneo,
  } = useMisTorneos();

  return (
    <div className="container mx-auto max-w-7xl p-6 text-neutroClaro">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutroClaro">Mis Torneos</h1>
          <p className="mt-1 text-sm text-neutroClaro/75">
            Gestioná, creá y supervisá el estado de tus competencias.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCrearTorneo}
          className="flex items-center gap-2 rounded-lg bg-azulAcero px-4 py-2 text-sm font-semibold text-neutroClaro shadow transition hover:opacity-95"
        >
          <span>+ Nuevo Torneo</span>
        </button>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto overflow-y-hidden border-b border-neutroClaro/15">
        {PESTANAS.map((tab) => {
          const activa = pestanaActiva === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setPestanaActiva(tab.key)}
              className={`-mb-px whitespace-nowrap border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
                activa
                  ? "border-azulAcero font-semibold text-azulAcero"
                  : "border-transparent text-neutroClaro/70 hover:border-neutroClaro/30 hover:text-neutroClaro"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-grafito/15 bg-neutroClaro py-12 text-center shadow-sm">
          <p className="text-sm text-grafito/70">Cargando torneos...</p>
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-peligro/30 bg-peligro/10 p-6 text-center">
          <p className="text-sm font-medium text-peligro">
            {error?.message || "No se pudieron cargar los torneos."}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 rounded-lg bg-azulAcero px-4 py-2 text-xs font-semibold text-neutroClaro transition hover:opacity-95"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <TablaTorneos
          torneos={torneosFiltrados}
          onAccion={handleAccionTorneo}
        />
      )}

      {modalAbierto && torneoSeleccionado && (
        <ModalDetalleTorneo torneo={torneoSeleccionado} onClose={cerrarModal} />
      )}
    </div>
  );
};
