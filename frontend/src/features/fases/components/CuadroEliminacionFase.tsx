import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type { ModoCargaResultado } from "@features/enfrentamientos/validators/enfrentamiento.validator";
import type { BracketTorneo, PartidoBracketItem } from "../types/fase.types";

export interface CuadroEliminacionFaseProps {
  bracket: BracketTorneo | undefined;
  faseId: number;
  puedeEditar?: boolean;
  cargando?: boolean;
  onSeleccionarPartido: (
    enfrentamiento: Enfrentamiento,
    modo: ModoCargaResultado,
  ) => void;
}

/**
 * Adapta un `PartidoBracketItem` del cuadro (bracket) al modelo `Enfrentamiento`
 * que espera el formulario/modal de carga de resultados.
 */
const aEnfrentamientoDesdeBracket = (
  partido: PartidoBracketItem,
  faseId: number,
  instancia: string,
  tieneVuelta: boolean,
  vueltaDeId: number | null,
): Enfrentamiento => ({
  id: partido.id,
  faseId,
  instancia,
  equipoAId: partido.equipoA?.id ?? null,
  equipoBId: partido.equipoB?.id ?? null,
  equipoA: partido.equipoA,
  equipoB: partido.equipoB,
  resultadoA: partido.resultadoA,
  resultadoB: partido.resultadoB,
  ganadorId: partido.ganadorId,
  comentario: null,
  siguienteId: partido.siguienteId,
  vueltaDeId,
  tieneVuelta,
  jugado: partido.ganadorId !== null,
});

/**
 * Renderiza un cruce único (partido simple o BYE) dentro de una ronda.
 */
function TarjetaPartidoSimple({
  partido,
  faseId,
  instancia,
  puedeEditar,
  onSeleccionar,
}: {
  partido: PartidoBracketItem;
  faseId: number;
  instancia: string;
  puedeEditar: boolean;
  onSeleccionar: (partido: Enfrentamiento, modo: ModoCargaResultado) => void;
}) {
  // Si aún no clasificó el equipo desde una ronda anterior, se muestra "Por definir"
  const nombreA = partido.equipoA?.nombre ?? "Por definir";
  const nombreB =
    partido.equipoB?.nombre ?? (partido.esBye ? "BYE" : "Por definir");

  // Solo se habilita cargar/editar resultado cuando no es BYE y ambos equipos tienen ID
  const equiposListos =
    !partido.esBye &&
    partido.equipoA?.id !== undefined &&
    partido.equipoB?.id !== undefined;

  return (
    <div className="rounded-lg border p-3 text-sm">
      <div className="mb-1 flex items-center justify-between text-xs opacity-65">
        <span>Cruce #{partido.numeroEnRonda}</span>
        {partido.esBye && (
          <span className="font-semibold">Pase directo (BYE)</span>
        )}
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={
              partido.ganadorId !== null &&
              partido.ganadorId === partido.equipoA?.id
                ? "font-bold"
                : undefined
            }
          >
            {nombreA}
          </span>
          <span className="font-mono text-xs">
            {partido.resultadoA !== null ? partido.resultadoA : "-"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className={
              partido.ganadorId !== null &&
              partido.ganadorId === partido.equipoB?.id
                ? "font-bold"
                : undefined
            }
          >
            {nombreB}
          </span>
          <span className="font-mono text-xs">
            {partido.resultadoB !== null ? partido.resultadoB : "-"}
          </span>
        </div>
      </div>

      {puedeEditar && equiposListos && (
        <button
          type="button"
          onClick={() =>
            onSeleccionar(
              aEnfrentamientoDesdeBracket(
                partido,
                faseId,
                instancia,
                false,
                null,
              ),
              "eliminacion",
            )
          }
          className="mt-3 w-full rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-black/5"
        >
          {partido.ganadorId !== null ? "Editar resultado" : "Cargar resultado"}
        </button>
      )}
    </div>
  );
}

export function CuadroEliminacionFase({
  bracket,
  faseId,
  puedeEditar = false,
  cargando = false,
  onSeleccionarPartido,
}: CuadroEliminacionFaseProps) {
  if (cargando) {
    return (
      <div className="rounded-lg border p-4 text-sm opacity-75">
        Cargando cuadro de eliminación...
      </div>
    );
  }

  if (!bracket || bracket.rondas.length === 0) {
    return (
      <div className="rounded-lg border p-4 text-sm opacity-75">
        Todavía no hay cruces generados para esta fase eliminatoria.
      </div>
    );
  }

  if (!bracket.idaYVuelta) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bracket.rondas.map((ronda) => (
          <div key={ronda.ronda} className="space-y-3 rounded-xl border p-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide">
              {ronda.instancia.replace(/_/g, " ")}
            </h4>
            <div className="space-y-3">
              {ronda.partidos.map((partido) => (
                <TarjetaPartidoSimple
                  key={partido.id}
                  partido={partido}
                  faseId={faseId}
                  instancia={ronda.instancia}
                  puedeEditar={puedeEditar}
                  onSeleccionar={onSeleccionarPartido}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {bracket.rondas.map((ronda) => (
        <div key={ronda.ronda} className="space-y-3 rounded-xl border p-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide">
            {ronda.instancia.replace(/_/g, " ")} (Ida y Vuelta)
          </h4>

          <div className="space-y-3">
            {ronda.cruces.map((cruce) => {
              const esBye = cruce.vuelta === null;
              const idaLista =
                !esBye &&
                cruce.ida.equipoA?.id !== undefined &&
                cruce.ida.equipoB?.id !== undefined;
              const vueltaLista =
                !esBye &&
                cruce.vuelta !== null &&
                cruce.vuelta.equipoA?.id !== undefined &&
                cruce.vuelta.equipoB?.id !== undefined;

              return (
                <div
                  key={cruce.numeroEnRonda}
                  className="space-y-2 rounded-lg border p-3 text-sm"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">
                      Serie #{cruce.numeroEnRonda}
                    </span>
                    {esBye ? (
                      <span className="font-semibold">Pase directo (BYE)</span>
                    ) : cruce.ganadorId !== null ? (
                      <span className="font-semibold text-emerald-700">
                        Avanza:{" "}
                        {cruce.ganadorId === cruce.ida.equipoA?.id
                          ? cruce.ida.equipoA?.nombre
                          : cruce.ganadorId === cruce.ida.equipoB?.id
                            ? cruce.ida.equipoB?.nombre
                            : cruce.vuelta?.equipoA?.id === cruce.ganadorId
                              ? cruce.vuelta?.equipoA?.nombre
                              : (cruce.vuelta?.equipoB?.nombre ??
                                `Equipo #${cruce.ganadorId}`)}
                      </span>
                    ) : (
                      <span className="opacity-65">Pendiente</span>
                    )}
                  </div>

                  <div className="rounded bg-black/5 p-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        <strong>Ida:</strong>{" "}
                        {cruce.ida.equipoA?.nombre ?? "Por definir"} vs{" "}
                        {cruce.ida.equipoB?.nombre ??
                          (esBye ? "BYE" : "Por definir")}
                      </span>
                      <span className="font-mono font-semibold">
                        {cruce.ida.resultadoA !== null &&
                        cruce.ida.resultadoB !== null
                          ? `${cruce.ida.resultadoA} - ${cruce.ida.resultadoB}`
                          : "Sin marcador"}
                      </span>
                    </div>
                    {puedeEditar && idaLista && (
                      <button
                        type="button"
                        onClick={() =>
                          onSeleccionarPartido(
                            aEnfrentamientoDesdeBracket(
                              cruce.ida,
                              faseId,
                              `${ronda.instancia}_ida`,
                              true,
                              null,
                            ),
                            "ida_serie",
                          )
                        }
                        className="mt-2 rounded border bg-white px-2 py-1 text-xs font-medium hover:bg-gray-50"
                      >
                        {cruce.ida.resultadoA !== null
                          ? "Editar marcador ida"
                          : "Cargar marcador ida"}
                      </button>
                    )}
                  </div>

                  {!esBye && cruce.vuelta !== null && (
                    <div className="rounded bg-black/5 p-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span>
                          <strong>Vuelta:</strong>{" "}
                          {cruce.vuelta.equipoA?.nombre ?? "Por definir"} vs{" "}
                          {cruce.vuelta.equipoB?.nombre ?? "Por definir"}
                        </span>
                        <span className="font-mono font-semibold">
                          {cruce.vuelta.resultadoA !== null &&
                          cruce.vuelta.resultadoB !== null
                            ? `${cruce.vuelta.resultadoA} - ${cruce.vuelta.resultadoB}`
                            : "Cargado"}
                        </span>
                      </div>
                      {puedeEditar && vueltaLista && (
                        <button
                          type="button"
                          onClick={() =>
                            onSeleccionarPartido(
                              aEnfrentamientoDesdeBracket(
                                cruce.vuelta!,
                                faseId,
                                `${ronda.instancia}_vuelta`,
                                false,
                                cruce.ida.id,
                              ),
                              "eliminacion",
                            )
                          }
                          className="mt-2 rounded border bg-white px-2 py-1 text-xs font-medium hover:bg-gray-50"
                        >
                          {cruce.ganadorId !== null
                            ? "Editar avance de vuelta"
                            : "Definir avance en vuelta"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
