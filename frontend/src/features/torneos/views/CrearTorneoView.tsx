import React from "react";
import { useCrearTorneo } from "../hooks/useCrearTorneo";
import {
  DESCRIPCIONES_FORMATO,
  type FormatoTorneo,
  type SistemaPuntuacion,
} from "../types/torneo.types";

import { esPotenciaDeDos, obtenerNombreRonda } from "../utils/torneoCalculos";
import { getFieldErrorMessage } from "@utils/mapBackendFieldErrors";

const POTENCIAS_CLASIFICADOS = [1, 2, 4, 8, 16, 32];

export const CrearTorneoView: React.FC = () => {
  const {
    form,
    isSubmitting,
    esGruposEliminatorias,
    esLiguilla,
    formato,
    cantidadGrupos,
    participantesPorGrupo,
    lineaDeCorte,
    idaYVuelta,
    resumen,
    errorGeneral,
    handleFormatoChange,
    handleGruposChange,
    handlePorGrupoChange,
    handleParticipantesChange,
    handleSistemaPuntuacionChange,
    volverAMisTorneos,
  } = useCrearTorneo();

  const opcionesCorteGrupo = POTENCIAS_CLASIFICADOS.filter(
    (n) => n <= Math.max(1, participantesPorGrupo || 2),
  );

  return (
    <div className="container mx-auto max-w-3xl p-6 text-grafito">
      <button
        type="button"
        onClick={volverAMisTorneos}
        className="mb-4 flex items-center gap-1 text-sm text-grafito/70 transition-colors hover:text-grafito"
      >
        ← Volver a Mis Torneos
      </button>

      <div className="rounded-xl border border-grafito/15 bg-neutroClaro p-8 shadow-lg">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-grafito">
            Crear Nuevo Torneo
          </h1>
          <p className="mt-1 text-sm text-grafito/75">
            Configurá los parámetros iniciales de tu competencia.
          </p>
        </div>

        {errorGeneral && (
          <div className="mb-6 rounded-lg border border-peligro/30 bg-peligro/10 p-4 text-sm text-peligro">
            {errorGeneral}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
          noValidate
          className="space-y-6"
        >
          {/* Nombre y Descripción */}
          <div className="space-y-4">
            <form.Field name="nombre">
              {(field) => {
                const msgError = getFieldErrorMessage(field.state.meta);
                return (
                  <div>
                    <label
                      htmlFor={field.name}
                      className="mb-1 block text-sm font-medium text-grafito"
                    >
                      Nombre del Torneo *
                    </label>
                    <input
                      id={field.name}
                      type="text"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                      placeholder="Ej: Torneo Relámpago F5"
                    />
                    {msgError && (
                      <span className="mt-1 block text-xs text-peligro">
                        {msgError}
                      </span>
                    )}
                  </div>
                );
              }}
            </form.Field>

            <form.Field name="descripcion">
              {(field) => (
                <div>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-sm font-medium text-grafito"
                  >
                    Descripción (Opcional)
                  </label>
                  <textarea
                    id={field.name}
                    rows={2}
                    value={field.state.value ?? ""}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                    placeholder="Detalles, reglas o premios..."
                  />
                </div>
              )}
            </form.Field>
          </div>

          {/* Formato y Sistema de Puntuación */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <form.Field name="formato">
              {(field) => (
                <div>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-sm font-medium text-grafito"
                  >
                    Formato de Competencia *
                  </label>
                  <select
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) =>
                      handleFormatoChange(e.target.value as FormatoTorneo)
                    }
                    className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                  >
                    <option value="liga_simple">
                      Liga simple (Todos contra todos)
                    </option>
                    <option value="liga_doble">
                      Liga doble (Ida y vuelta)
                    </option>
                    <option value="eliminacion_simple">
                      Eliminación simple
                    </option>
                    <option value="eliminacion_doble">Eliminación doble</option>
                    <option value="liguilla_eliminacion">
                      Liguilla + Playoffs
                    </option>
                    <option value="grupos_eliminatorias">
                      Fase de Grupos + Eliminatorias
                    </option>
                  </select>
                  <p className="mt-1.5 text-xs italic text-grafito/70">
                    {DESCRIPCIONES_FORMATO[formato]}
                  </p>
                </div>
              )}
            </form.Field>

            <form.Field name="sistemaPuntuacion">
              {(field) => (
                <div>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-sm font-medium text-grafito"
                  >
                    {esGruposEliminatorias
                      ? "Puntuación en Grupos *"
                      : esLiguilla
                        ? "Puntuación en Fase Regular *"
                        : "Sistema de Puntuación *"}
                  </label>

                  {formato === "eliminacion_simple" ||
                  formato === "eliminacion_doble" ? (
                    <div className="w-full rounded-lg border border-grafito/15 bg-grafito/5 px-4 py-2 text-sm text-grafito/70">
                      Ganada / Perdida (Llave directa)
                    </div>
                  ) : (
                    <>
                      <select
                        id={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) =>
                          handleSistemaPuntuacionChange(
                            e.target.value as SistemaPuntuacion,
                          )
                        }
                        className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                      >
                        <option value="futbol_clasico">
                          Fútbol Clásico (3v, 1e, 0p)
                        </option>
                        <option value="sistema_alternativo">
                          Alternativo (2v, 1e, 0p)
                        </option>
                        <option value="ganada_perdida">
                          Ganada / Perdida (1v, 0e, 0p)
                        </option>
                      </select>
                      <p className="mt-1 text-[11px] italic text-grafito/70">
                        Define cómo suman puntos los equipos en la tabla de
                        posiciones.
                      </p>
                    </>
                  )}
                </div>
              )}
            </form.Field>
          </div>

          {/* ÁREA DINÁMICA DE PARTICIPANTES Y GRUPOS */}
          <div className="rounded-xl border border-grafito/15 bg-grafito/3 p-5">
            {esGruposEliminatorias ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <form.Field name="cantidadGrupos">
                    {(field) => {
                      const msgError = getFieldErrorMessage(field.state.meta);
                      return (
                        <div>
                          <label
                            htmlFor={field.name}
                            className="mb-1 block text-sm font-medium text-grafito"
                          >
                            Grupos (Potencia de 2) *
                          </label>
                          <select
                            id={field.name}
                            value={field.state.value ?? ""}
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              handleGruposChange(
                                e.target.value ? Number(e.target.value) : null,
                              )
                            }
                            className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                          >
                            <option value="">Seleccionar...</option>
                            <option value={2}>2 Grupos</option>
                            <option value={4}>4 Grupos</option>
                            <option value={8}>8 Grupos</option>
                            <option value={16}>16 Grupos</option>
                            <option value={32}>32 Grupos</option>
                          </select>
                          {msgError && (
                            <span className="mt-1 block text-xs text-peligro">
                              {msgError}
                            </span>
                          )}
                        </div>
                      );
                    }}
                  </form.Field>

                  <form.Field name="participantesPorGrupo">
                    {(field) => {
                      const msgError = getFieldErrorMessage(field.state.meta);
                      return (
                        <div>
                          <label
                            htmlFor={field.name}
                            className="mb-1 block text-sm font-medium text-grafito"
                          >
                            Equipos por grupo *
                          </label>
                          <input
                            id={field.name}
                            type="number"
                            min={2}
                            max={64}
                            value={field.state.value ?? ""}
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              handlePorGrupoChange(
                                e.target.value ? Number(e.target.value) : null,
                              )
                            }
                            className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                            placeholder="Ej: 4"
                          />
                          {msgError && (
                            <span className="mt-1 block text-xs text-peligro">
                              {msgError}
                            </span>
                          )}
                        </div>
                      );
                    }}
                  </form.Field>

                  <form.Field name="lineaDeCorte">
                    {(field) => {
                      const msgError = getFieldErrorMessage(field.state.meta);
                      return (
                        <div>
                          <label
                            htmlFor={field.name}
                            className="mb-1 block text-sm font-medium text-grafito"
                          >
                            Clasifican por grupo *
                          </label>
                          <select
                            id={field.name}
                            value={field.state.value ?? ""}
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              field.handleChange(
                                e.target.value ? Number(e.target.value) : null,
                              )
                            }
                            className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                          >
                            {opcionesCorteGrupo.map((cant) => (
                              <option key={cant} value={cant}>
                                {cant} {cant === 1 ? "equipo" : "equipos"}
                              </option>
                            ))}
                          </select>
                          {msgError && (
                            <span className="mt-1 block text-xs text-peligro">
                              {msgError}
                            </span>
                          )}
                        </div>
                      );
                    }}
                  </form.Field>
                </div>

                {resumen.totalParticipantes > 128 && (
                  <span className="block text-xs text-peligro">
                    ⚠️ El torneo no puede superar el límite de 128 participantes
                    en total (actualmente: {resumen.totalParticipantes}).
                  </span>
                )}
              </div>
            ) : esLiguilla ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <form.Field name="cantidadParticipantes">
                  {(field) => {
                    const msgError = getFieldErrorMessage(field.state.meta);
                    return (
                      <div>
                        <label
                          htmlFor={field.name}
                          className="mb-1 block text-sm font-medium text-grafito"
                        >
                          Equipos en Fase Regular *
                        </label>
                        <input
                          id={field.name}
                          type="number"
                          min={2}
                          max={128}
                          value={field.state.value ?? ""}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            const raw = e.target.value;
                            handleParticipantesChange(
                              raw === "" ? Number.NaN : Number(raw),
                            );
                          }}
                          className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                          placeholder="Ej: 16"
                        />
                        {msgError && (
                          <span className="mt-1 block text-xs text-peligro">
                            {msgError}
                          </span>
                        )}
                      </div>
                    );
                  }}
                </form.Field>

                <form.Field name="lineaDeCorte">
                  {(field) => {
                    const msgError = getFieldErrorMessage(field.state.meta);
                    return (
                      <div>
                        <label
                          htmlFor={field.name}
                          className="mb-1 block text-sm font-medium text-grafito"
                        >
                          Clasifican a Playoffs *
                        </label>
                        <input
                          id={field.name}
                          type="number"
                          min={2}
                          max={Math.max(2, resumen.totalParticipantes || 2)}
                          value={field.state.value ?? ""}
                          onBlur={field.handleBlur}
                          onChange={(e) =>
                            field.handleChange(
                              e.target.value ? Number(e.target.value) : null,
                            )
                          }
                          className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30"
                          placeholder="Ej: 8"
                        />
                        {msgError && (
                          <span className="mt-1 block text-xs text-peligro">
                            {msgError}
                          </span>
                        )}
                      </div>
                    );
                  }}
                </form.Field>
              </div>
            ) : (
              <form.Field name="cantidadParticipantes">
                {(field) => {
                  const msgError = getFieldErrorMessage(field.state.meta);
                  return (
                    <div>
                      <label
                        htmlFor={field.name}
                        className="mb-1 block text-sm font-medium text-grafito"
                      >
                        Cantidad Máxima de Participantes (2 - 128) *
                      </label>
                      <input
                        id={field.name}
                        type="number"
                        min={2}
                        max={128}
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        onChange={(e) =>
                          handleParticipantesChange(Number(e.target.value))
                        }
                        className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30 sm:w-1/2"
                        placeholder="Ej: 16"
                      />
                      {msgError && (
                        <span className="mt-1 block text-xs text-peligro">
                          {msgError}
                        </span>
                      )}
                    </div>
                  );
                }}
              </form.Field>
            )}

            {/* Checkbox de Ida y Vuelta para la fase eliminatoria */}
            {(esGruposEliminatorias || esLiguilla) && (
              <form.Field name="idaYVuelta">
                {(field) => (
                  <div className="mt-4 flex items-center gap-2.5 border-t border-grafito/15 pt-3">
                    <input
                      id={field.name}
                      type="checkbox"
                      checked={Boolean(field.state.value)}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.checked)}
                      className="h-4 w-4 rounded border-grafito/30 text-azulAcero focus:ring-azulAcero"
                    />
                    <label
                      htmlFor={field.name}
                      className="cursor-pointer select-none text-sm text-grafito"
                    >
                      Jugar los cruces de eliminación (Playoffs) a{" "}
                      <strong>ida y vuelta</strong>
                    </label>
                  </div>
                )}
              </form.Field>
            )}

            {/* PANEL DE RESUMEN NARRATIVO */}
            <div className="mt-4 space-y-2 rounded-xl border border-azulAcero/25 bg-azulAcero/10 p-4 text-sm text-grafito">
              <h4 className="flex items-center gap-2 font-bold text-azulAcero">
                📋 Dinámica del Torneo
              </h4>

              {esLiguilla ? (
                <div className="space-y-1.5 leading-relaxed text-grafito/90">
                  <p>
                    <strong>1. Fase Regular:</strong> Competirán{" "}
                    <strong>{resumen.totalParticipantes} equipos</strong> en
                    formato todos contra todos sumando puntos en una tabla
                    única.
                  </p>
                  <p>
                    <strong>2. Playoffs:</strong> Al finalizar, los mejores{" "}
                    <strong>{resumen.totalClasificados} equipos</strong> avanzan
                    al cuadro de eliminación directa
                    {esPotenciaDeDos(resumen.totalClasificados) &&
                      ` arrancando directamente desde ${obtenerNombreRonda(resumen.totalClasificados)}`}
                    {idaYVuelta
                      ? " (cruces finales a ida y vuelta)"
                      : " (partido único, sin vuelta)"}
                    .
                  </p>
                  {resumen.infoLlave && (
                    <div className="mt-2 rounded-lg border border-alerta/40 bg-alerta/15 p-2.5 text-xs text-grafito">
                      ⚠️ <strong>Llave asimétrica:</strong> Los mejores{" "}
                      <strong>{resumen.infoLlave.byes} equipo(s)</strong> de la
                      tabla obtendrán pase libre (bye) directo a{" "}
                      <strong>{resumen.infoLlave.nombreRondaObjetivo}</strong>,
                      mientras que los {resumen.infoLlave.jueganPrimeraRonda}{" "}
                      restantes disputarán una ronda preliminar clasificatoria.
                    </div>
                  )}
                </div>
              ) : esGruposEliminatorias ? (
                <div className="space-y-1.5 leading-relaxed text-grafito/90">
                  <p>
                    <strong>1. Fase de Grupos:</strong>{" "}
                    {resumen.totalParticipantes} equipos repartidos en{" "}
                    {cantidadGrupos} grupos de {participantesPorGrupo} equipos
                    cada uno.
                  </p>
                  <p>
                    <strong>2. Cuadro Final:</strong> Clasifican los mejores{" "}
                    {lineaDeCorte} de cada grupo (total de{" "}
                    <strong>{resumen.totalClasificados} clasificados</strong>)
                    {esPotenciaDeDos(resumen.totalClasificados) &&
                      ` comenzando en ${obtenerNombreRonda(resumen.totalClasificados)}`}
                    {idaYVuelta
                      ? " (cruces finales a ida y vuelta)"
                      : " (partido único, sin vuelta)"}
                    .
                  </p>
                  {resumen.tieneByesGrupos && (
                    <div className="rounded border border-alerta/40 bg-alerta/15 p-2 text-xs text-grafito">
                      ⚠️ <strong>Fecha libre:</strong> Al ser zonas con
                      participantes impares, 1 equipo por grupo tendrá descanso
                      en cada jornada.
                    </div>
                  )}
                  {resumen.infoLlave && (
                    <div className="mt-1 rounded-lg border border-alerta/40 bg-alerta/15 p-2.5 text-xs text-grafito">
                      ⚠️ <strong>Playoffs con Byes:</strong> Al clasificar{" "}
                      {resumen.totalClasificados} equipos,{" "}
                      <strong>{resumen.infoLlave.byes} equipo(s)</strong>{" "}
                      pasarán directo a {resumen.infoLlave.nombreRondaObjetivo},
                      y los {resumen.infoLlave.jueganPrimeraRonda} restantes
                      jugarán la ronda previa.
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5 leading-relaxed text-grafito/90">
                  <p>
                    El torneo se jugará con{" "}
                    <strong>{resumen.totalParticipantes} participantes</strong>{" "}
                    bajo el formato seleccionado.
                  </p>
                  {resumen.infoLlave && (
                    <div className="mt-1 rounded-lg border border-alerta/40 bg-alerta/15 p-2.5 text-xs text-grafito">
                      ⚠️ <strong>Cuadro con Byes:</strong> Como{" "}
                      {resumen.totalParticipantes} no forma una llave perfecta
                      de eliminación,{" "}
                      <strong>{resumen.infoLlave.byes} equipo(s)</strong>{" "}
                      avanzarán directamente a{" "}
                      {resumen.infoLlave.nombreRondaObjetivo} por pase libre.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Fecha de Inicio */}
          <form.Field name="fechaInicio">
            {(field) => {
              const msgError = getFieldErrorMessage(field.state.meta);
              return (
                <div>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-sm font-medium text-grafito"
                  >
                    Fecha de Inicio (Opcional)
                  </label>
                  <input
                    id={field.name}
                    type="date"
                    value={field.state.value ?? ""}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full rounded-lg border border-grafito/25 bg-white px-4 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30 sm:w-1/2"
                  />
                  {msgError && (
                    <span className="mt-1 block text-xs text-peligro">
                      {msgError}
                    </span>
                  )}
                </div>
              );
            }}
          </form.Field>

          {/* Botones de Acción */}
          <div className="flex justify-end gap-3 border-t border-grafito/15 pt-4">
            <button
              type="button"
              onClick={volverAMisTorneos}
              className="rounded-lg border border-grafito/25 bg-white px-5 py-2 text-sm font-medium text-grafito transition-colors hover:bg-grafito/5"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-azulAcero px-5 py-2 text-sm font-semibold text-neutroClaro shadow transition-opacity hover:opacity-95 disabled:opacity-50"
            >
              {isSubmitting ? "Creando..." : "Crear Torneo (Borrador)"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
