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
  onSeleccionarPartido: (
    enfrentamiento: Enfrentamiento,
    modo: ModoCargaResultado,
  ) => void;
}

/**
 * Renderiza el cuadro eliminatorio por rondas, respetando la unión discriminada
 * de `BracketTorneo` según `bracket.idaYVuelta`.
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

  if (bracket.idaYVuelta) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {bracket.rondas.map((ronda) => (
          <div key={ronda.ronda} className="space-y-3 rounded-xl border p-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide">
              {ronda.instancia.replace(/_/g, " ")} (Ida y Vuelta)
            </h4>

            <div className="space-y-3">
              {ronda.cruces.map((cruce) => (
                <TarjetaPartidoIdaVuelta
                  key={cruce.numeroEnRonda}
                  cruce={cruce}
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
