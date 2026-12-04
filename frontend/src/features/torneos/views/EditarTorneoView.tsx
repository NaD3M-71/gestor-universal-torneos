import React from "react";
import { useEditarTorneo, type ConfirmVariant } from "../hooks/useEditarTorneo";

const confirmButtonStyles: Record<ConfirmVariant, string> = {
  primary: "bg-azulAcero hover:opacity-95 text-neutroClaro",
  warning: "bg-alerta hover:opacity-95 text-grafito",
  danger: "bg-peligro hover:opacity-95 text-neutroClaro",
};

export const EditarTorneoView: React.FC = () => {
  const {
    torneoId,
    torneo,
    equipos,
    loading,
    error,
    cupoAlcanzado,
    esGrupos,
    cantidadGrupos,
    asignacionesGrupos,
    hayCambiosSinGuardar,
    isGuardandoGrupos,
    isSorteandoGrupos,
    handleCambioGrupoLocal,
    handleGuardarGrupos,
    handleSortearGrupos,
    handleEliminarEquipo,
    handleIniciarTorneo,
    handleCancelarTorneo,
    modalConfig,
    cerrarModal,
    isProcessingModal,
    volverAMisTorneos,
    InscripcionEquiposForm,
  } = useEditarTorneo();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-grafito/70">
        Cargando configuración del torneo...
      </div>
    );
  }

  if (!torneo) {
    return (
      <div className="container mx-auto max-w-4xl p-6 text-center text-grafito">
        <p className="text-sm font-medium text-peligro">
          Torneo no encontrado o inaccesible.
        </p>
        <button
          type="button"
          onClick={volverAMisTorneos}
          className="mt-4 text-sm font-semibold text-azulAcero underline"
        >
          Volver a Mis Torneos
        </button>
      </div>
    );
  }

  const conteosGruposActuales = Array.from(
    { length: cantidadGrupos },
    (_, i) => {
      const gNum = i + 1;
      const cantidad = equipos.filter(
        (eq) => asignacionesGrupos[eq.id] === gNum,
      ).length;
      return { gNum, cantidad };
    },
  );

  const gruposConImpar = conteosGruposActuales.filter(
    (g) => g.cantidad > 0 && g.cantidad % 2 !== 0,
  );
  const faseConCorte = torneo.fases?.find(
    (f) => f.lineaDeCorte !== null && f.lineaDeCorte !== undefined,
  );
  const cortePorGrupo = faseConCorte?.lineaDeCorte ?? 0;

  const gruposInsuficientesParaCorte =
    cortePorGrupo > 0
      ? conteosGruposActuales.filter(
          (g) => g.cantidad > 0 && g.cantidad < cortePorGrupo,
        )
      : [];

  return (
    <div className="container mx-auto max-w-5xl p-6 text-neutroClaro">
      {/* Cabecera */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={volverAMisTorneos}
            className="mb-2 flex items-center gap-1 text-sm text-neutroClaro/80 transition-colors hover:text-neutroClaro"
          >
            ← Volver a Mis Torneos
          </button>
          <h1 className="text-3xl font-bold text-neutroClaro">
            {torneo.nombre}
          </h1>
          <p className="mt-1 text-sm text-neutroClaro/80">
            Formato:{" "}
            <span className="font-semibold capitalize text-neutroClaro">
              {torneo.formato.replaceAll("_", " ")}
            </span>{" "}
            | Participantes inscriptos:{" "}
            <span className="font-bold text-azulAcero">
              {equipos.length} / {torneo.cantidadParticipantes}
            </span>
            {esGrupos && ` | Grupos: ${cantidadGrupos}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCancelarTorneo}
            className="rounded-lg border border-peligro/30 bg-peligro/10 px-4 py-2 text-sm font-semibold text-peligro transition-colors hover:bg-peligro/15"
          >
            Cancelar Torneo
          </button>
          <button
            type="button"
            onClick={handleIniciarTorneo}
            disabled={equipos.length < 2}
            className="rounded-lg bg-verdeVictoria px-4 py-2 text-sm font-semibold text-neutroClaro shadow transition-opacity hover:opacity-95 disabled:opacity-50"
            title={
              equipos.length < 2
                ? "Se necesitan al menos 2 equipos para iniciar"
                : "Iniciar competencia"
            }
          >
            🚀 Iniciar Torneo Oficial
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-peligro/30 bg-peligro/10 p-4 text-sm text-peligro">
          {error}
        </div>
      )}

      {/* SECCIÓN DE GESTIÓN DE GRUPOS */}
      {esGrupos && equipos.length > 0 && (
        <div className="mb-6 rounded-xl border bg-neutroClaro text-grafito border-grafito/15 p-5">
          <div className="mb-3 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-azulAcero">
                Distribución por Grupos
              </h2>
              <p className="mt-0.5 text-xs text-grafito/80">
                Asegurate de repartir equitativamente los equipos. Ningún grupo
                debe quedar vacío.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleSortearGrupos()}
                disabled={isSorteandoGrupos}
                className="rounded-lg bg-azulAcero px-3 py-1.5 text-xs font-semibold text-neutroClaro shadow transition-opacity hover:opacity-95 disabled:opacity-50"
                title="Reparte automáticamente los equipos de forma equitativa"
              >
                {isSorteandoGrupos
                  ? "Sorteando..."
                  : "🎲 Sortear Grupos al Azar"}
              </button>
              <button
                type="button"
                onClick={() => void handleGuardarGrupos()}
                disabled={isGuardandoGrupos}
                className="rounded-lg border border-azulAcero/35 bg-neutroClaro px-3 py-1.5 text-xs font-semibold text-azulAcero transition-colors hover:bg-azulAcero/5 disabled:opacity-50"
              >
                {isGuardandoGrupos ? "Guardando..." : "💾 Guardar Asignaciones"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-grafito/15 pt-3 sm:grid-cols-4">
            {conteosGruposActuales.map(({ gNum, cantidad }) => {
              const estaVacio = cantidad === 0;

              return (
                <div
                  key={gNum}
                  className={`rounded-lg border p-2.5 text-xs ${
                    estaVacio
                      ? "border-alerta/60 bg-alerta/20 text-grafito"
                      : "border-grafito/15 bg-white text-grafito"
                  }`}
                >
                  <span className="font-bold">Grupo {gNum}:</span> {cantidad}{" "}
                  {cantidad === 1 ? "equipo" : "equipos"}
                  {estaVacio && (
                    <span className="mt-0.5 block text-[10px] font-semibold text-grafito/80">
                      ⚠️ Vacío
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Avisos contextuales de clasificación, fecha libre/bye y cambios pendientes */}
          {(hayCambiosSinGuardar ||
            gruposConImpar.length > 0 ||
            gruposInsuficientesParaCorte.length > 0) && (
            <div className="mt-3 space-y-1.5 rounded-lg border border-alerta/50 bg-alerta/15 p-3 text-xs text-grafito">
              {hayCambiosSinGuardar && (
                <p>
                  💾 <strong>Cambios sin guardar:</strong> Recordá pulsar{" "}
                  <strong>Guardar Asignaciones</strong> para persistir la
                  distribución actual.
                </p>
              )}
              {gruposConImpar.length > 0 && (
                <p>
                  ℹ️ <strong>Fecha libre / Bye en grupo:</strong>{" "}
                  {gruposConImpar
                    .map((g) => `Grupo ${g.gNum} (${g.cantidad} equipos)`)
                    .join(", ")}{" "}
                  tiene cantidad impar, por lo que tendrá 1 equipo libre por
                  jornada.
                </p>
              )}
              {gruposInsuficientesParaCorte.length > 0 && (
                <p>
                  ⚠️ <strong>Clasificación:</strong> El torneo prevé clasificar{" "}
                  <strong>{cortePorGrupo}</strong> por grupo, pero{" "}
                  {gruposInsuficientesParaCorte
                    .map((g) => `Grupo ${g.gNum}`)
                    .join(", ")}{" "}
                  tiene menos equipos asignados que el corte configurado.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Formulario de Inscripción de Equipos */}
        <div className="md:col-span-1">
          <InscripcionEquiposForm
            torneoId={torneoId}
            cupoAlcanzado={cupoAlcanzado}
          />
        </div>

        {/* Listado de Equipos Inscriptos con Selector de Grupo */}
        <div className="rounded-xl border border-grafito/15 bg-neutroClaro p-6 shadow-sm md:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-grafito">
            Equipos Inscriptos ({equipos.length})
          </h2>

          {equipos.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-grafito/20 py-12 text-center">
              <p className="text-sm text-grafito/60">
                No hay equipos inscriptos todavía.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {equipos.map((eq, index) => (
                <div
                  key={eq.id}
                  className="flex flex-col items-start justify-between gap-3 rounded-lg border border-grafito/15 bg-grafito/3 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-grafito/50">
                        #{index + 1}
                      </span>
                      <h3 className="font-semibold text-grafito">
                        {eq.nombre}
                      </h3>
                    </div>
                    {eq.integrantes && eq.integrantes.length > 0 && (
                      <p className="mt-1 text-xs text-grafito/70">
                        Integrantes:{" "}
                        {eq.integrantes.map((i) => i.nombre).join(", ")}
                      </p>
                    )}
                  </div>

                  {esGrupos && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-grafito/75">
                        Grupo:
                      </span>
                      <select
                        value={asignacionesGrupos[eq.id] ?? ""}
                        onChange={(e) =>
                          handleCambioGrupoLocal(
                            eq.id,
                            e.target.value ? Number(e.target.value) : null,
                          )
                        }
                        className="rounded-md border border-grafito/25 bg-white px-2.5 py-1 text-xs font-semibold text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                      >
                        <option value="">Sin grupo</option>
                        {Array.from(
                          { length: cantidadGrupos },
                          (_, i) => i + 1,
                        ).map((gNum) => (
                          <option key={gNum} value={gNum}>
                            Grupo {gNum}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleEliminarEquipo(eq.id)}
                    className="rounded px-2 py-1 text-xs font-semibold text-peligro transition-colors hover:bg-peligro/10"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modalConfig.isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-grafito/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-grafito shadow-xl">
            <h2 className="text-lg font-bold text-grafito">
              {modalConfig.title}
            </h2>
            <p className="mt-2 text-sm text-grafito/80">
              {modalConfig.message}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={cerrarModal}
                disabled={isProcessingModal}
                className="rounded-lg border border-grafito/20 bg-white px-4 py-2 text-sm font-medium text-grafito transition-colors hover:bg-grafito/5 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void modalConfig.onConfirm()}
                disabled={isProcessingModal}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-opacity disabled:opacity-50 ${
                  confirmButtonStyles[modalConfig.variant]
                }`}
              >
                {isProcessingModal ? "Procesando..." : modalConfig.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
