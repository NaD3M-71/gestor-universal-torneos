import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type { ModoCargaResultado } from "@features/enfrentamientos/validators/enfrentamiento.validator";
import type { BracketTorneo } from "../types/fase.types";
import { TarjetaPartidoSimple } from "./TarjetaPartidoSimple";
import { TarjetaPartidoIdaVuelta } from "./TarjetaPartidoIdaVuelta";

export interface CuadroEliminacionFaseProps {
  bracket: BracketTorneo | undefined;
  faseId: number;
  puedeEditar?: boolean;
  cargando?: boolean;
  onSeleccionarPartido?: (
    enfrentamiento: Enfrentamiento,
    modo: ModoCargaResultado,
  ) => void;
}

const formatearTituloRonda = (instancia: string) =>
  instancia.replace(/_/g, " ");

/**
 * Renderiza el cuadro eliminatorio en columnas progresivas de izquierda a derecha,
 * centrando verticalmente cada cruce respecto a sus llaves anteriores y dibujando
 * conectores limpios entre rondas.
 */
export function CuadroEliminacionFase({
  bracket,
  faseId,
  puedeEditar = false,
  cargando = false,
  onSeleccionarPartido,
}: CuadroEliminacionFaseProps) {
  if (cargando) {
    return (
      <div className="rounded-xl border border-neutroClaro/15 bg-neutroClaro/5 p-4 text-sm text-neutroClaro/75">
        Cargando cuadro de eliminación...
      </div>
    );
  }

  if (!bracket || bracket.rondas.length === 0) {
    return (
      <div className="rounded-xl border border-neutroClaro/15 bg-neutroClaro/5 p-4 text-sm text-neutroClaro/75">
        Todavía no hay cruces generados para esta fase eliminatoria.
      </div>
    );
  }

  const totalRondas = bracket.rondas.length;

  if (bracket.idaYVuelta) {
    return (
      <div className="overflow-x-auto pb-4">
        <div className="inline-flex min-w-full items-stretch gap-8">
          {bracket.rondas.map((ronda, indiceRonda) => {
            const esPrimeraRonda = indiceRonda === 0;
            const esUltimaRonda = indiceRonda === totalRondas - 1;

            return (
              <div
                key={ronda.ronda}
                className="flex min-w-67.5 flex-1 flex-col"
              >
                <div className="mb-4 border-b border-neutroClaro/15 pb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutroClaro/80">
                    {formatearTituloRonda(ronda.instancia)} · Ida y Vuelta
                  </h4>
                </div>

                <div className="flex flex-1 flex-col justify-around gap-4">
                  {ronda.cruces.map((cruce, indiceCruce) => {
                    const esParSuperior = indiceCruce % 2 === 0;

                    return (
                      <div
                        key={`serie-${cruce.numeroEnRonda}`}
                        className="relative flex flex-1 items-center py-2"
                      >
                        {!esPrimeraRonda && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none -ml-4 h-px w-4 bg-neutroClaro/25"
                          />
                        )}

                        <div className="w-full">
                          <TarjetaPartidoIdaVuelta
                            cruce={cruce}
                            faseId={faseId}
                            instancia={ronda.instancia}
                            puedeEditar={puedeEditar}
                            onSeleccionar={onSeleccionarPartido}
                          />
                        </div>

                        {!esUltimaRonda && (
                          <>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none h-px w-4 bg-neutroClaro/25"
                            />
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none absolute right-0 w-px bg-neutroClaro/25 ${
                                esParSuperior
                                  ? "top-1/2 h-1/2"
                                  : "bottom-1/2 h-1/2"
                              }`}
                            />
                          </>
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
    );
  }

  return (
    <div className="overflow-x-auto pb-4">
      <div className="inline-flex min-w-full items-stretch gap-8">
        {bracket.rondas.map((ronda, indiceRonda) => {
          const esPrimeraRonda = indiceRonda === 0;
          const esUltimaRonda = indiceRonda === totalRondas - 1;

          return (
            <div key={ronda.ronda} className="flex min-w-67.5 flex-1 flex-col">
              <div className="mb-4 border-b border-neutroClaro/15 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutroClaro/80">
                  {formatearTituloRonda(ronda.instancia)}
                </h4>
              </div>

              <div className="flex flex-1 flex-col justify-around gap-4">
                {ronda.partidos.map((partido, indicePartido) => {
                  const esParSuperior = indicePartido % 2 === 0;

                  return (
                    <div
                      key={`partido-${partido.id}`}
                      className="relative flex flex-1 items-center py-2"
                    >
                      {!esPrimeraRonda && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none -ml-4 h-px w-4 bg-neutroClaro/25"
                        />
                      )}

                      <div className="w-full">
                        <TarjetaPartidoSimple
                          partido={partido}
                          faseId={faseId}
                          instancia={ronda.instancia}
                          puedeEditar={puedeEditar}
                          onSeleccionar={onSeleccionarPartido}
                        />
                      </div>

                      {!esUltimaRonda && (
                        <>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none h-px w-4 bg-neutroClaro/25"
                          />
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute right-0 w-px bg-neutroClaro/25 ${
                              esParSuperior
                                ? "top-1/2 h-1/2"
                                : "bottom-1/2 h-1/2"
                            }`}
                          />
                        </>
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
  );
}
