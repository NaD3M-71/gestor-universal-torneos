import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type { ModoCargaResultado } from "@features/enfrentamientos/validators/enfrentamiento.validator";
import type { BracketTorneo } from "../types/fase.types";
import { TarjetaPartidoSimple } from "./TarjetaPartidoSimple";
import { TarjetaPartidoIdaVuelta } from "./TarjetaPartidoIdaVuelta";
import { useState } from "react";
import { ModalComentarioDesempate } from "./ModalComentarioDesempate";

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
  const [comentarioActivo, setComentarioActivo] = useState<{
    titulo: string;
    texto: string;
  } | null>(null);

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
      // el contenedor exterior habilita scroll horizontal
      <div className="overflow-x-auto pb-4">
        {/* Creamos la fila: al tener items-stretch, todas las columnas miden lo mismo de alto */}
        <div className="inline-flex min-w-full items-stretch gap-8">
          {/* formamos las columnas con su encabezado arriba (CUARTOS, SEMIFINAL, FINAL)*/}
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

                    // renderizamos cada cruce
                    return (
                      <div
                        key={`serie-${cruce.numeroEnRonda}`}
                        className="relative flex flex-1 items-center py-2"
                      >
                        {/* línea horizontal que recibe el  avance desde la llave de la 
                        ronda anterior. -ml-4 la acerca al hueco entre laS columnas */}
                        {!esPrimeraRonda && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none -ml-4 h-px w-4 bg-neutroClaro/25"
                          />
                        )}

                        <div className="min-w-0 flex-1 px-2">
                          <TarjetaPartidoIdaVuelta
                            cruce={cruce}
                            faseId={faseId}
                            instancia={ronda.instancia}
                            puedeEditar={puedeEditar}
                            onSeleccionar={onSeleccionarPartido}
                            onVerComentario={(titulo, texto) =>
                              setComentarioActivo({ titulo, texto })
                            }
                          />
                        </div>

                        {!esUltimaRonda && (
                          <>
                            {/* linea horizontal que sale desde el centro vertical de la tarjeta
                            hacia el borde derecho del slot. */}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none h-px w-4 bg-neutroClaro/25"
                            />

                            {/* Tramo vertical en el borde derecho: el cruce par baja desde la
                            mitad (top-1/2 h-1/2) y el impar sube hasta la mitad
                            (bottom-1/2 h-1/2), cerrando la unión entre ambos partidos. */}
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
        <ModalComentarioDesempate
          abierto={comentarioActivo !== null}
          tituloSerie={comentarioActivo?.titulo ?? ""}
          comentario={comentarioActivo?.texto ?? ""}
          onCerrar={() => setComentarioActivo(null)}
        />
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

                      <div className="min-w-0 flex-1 px-2">
                        <TarjetaPartidoSimple
                          partido={partido}
                          faseId={faseId}
                          instancia={ronda.instancia}
                          puedeEditar={puedeEditar}
                          onSeleccionar={onSeleccionarPartido}
                          onVerComentario={(titulo, texto) =>
                            setComentarioActivo({ titulo, texto })
                          }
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
      <ModalComentarioDesempate
        abierto={comentarioActivo !== null}
        tituloSerie={comentarioActivo?.titulo ?? ""}
        comentario={comentarioActivo?.texto ?? ""}
        onCerrar={() => setComentarioActivo(null)}
      />
    </div>
  );
}
