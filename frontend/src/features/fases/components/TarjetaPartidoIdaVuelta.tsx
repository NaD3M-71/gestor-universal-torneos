import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type { ModoCargaResultado } from "@features/enfrentamientos/validators/enfrentamiento.validator";
import type { CruceIdaYVuelta } from "../types/fase.types";
import {
  aEnfrentamientoDesdeBracket,
  formatearMarcador,
  obtenerNombreGanadorSerie,
} from "../utils/bracket.helpers";

interface TarjetPartidoIdaVueltaProps {
  cruce: CruceIdaYVuelta;
  faseId: number;
  instancia: string;
  puedeEditar: boolean;
  onSeleccionar: (partido: Enfrentamiento, modo: ModoCargaResultado) => void;
}

/**
 * Tarjeta para una serie eliminatoria de ida y vuelta (o pase directo (BYE) si `cruce.vuelta` es `null`).
 */
export function TarjetaPartidoIdaVuelta({
  cruce,
  faseId,
  instancia,
  puedeEditar,
  onSeleccionar,
}: TarjetPartidoIdaVueltaProps) {
  // Cuando `vuelta` es `null`, la serie no tiene partido de vuelta y actúa como BYE
  const esBye = cruce.vuelta === null;

  // La ida está lista para cargar marcador si no es BYE y ambos equipos tienen `id`
  const idaLista =
    !esBye &&
    cruce.ida.equipoA?.id !== undefined &&
    cruce.ida.equipoB?.id !== undefined;

  // La vuelta está lista si existe el partido de vuelta y ambos equipos tienen `id`
  const vueltaLista =
    !esBye &&
    cruce.vuelta !== null &&
    cruce.vuelta.equipoA?.id !== undefined &&
    cruce.vuelta.equipoB?.id !== undefined;

  return (
    <div className="space-y-2 rounded-lg border p-3 text-sm">
      {/* Cabecera de la serie: muestra estado BYE, equipo que avanza o "Pendiente" */}
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">Serie #{cruce.numeroEnRonda}</span>
        {esBye ? (
          <span className="font-semibold">Pase directo (BYE)</span>
        ) : cruce.ganadorId !== null ? (
          <span className="font-semibold text-emerald-700">
            Avanza: {obtenerNombreGanadorSerie(cruce)}
          </span>
        ) : (
          <span className="opacity-65">Pendiente</span>
        )}
      </div>

      {/* Bloque del partido de Ida: se abre en modo "ida_serie" */}
      <div className="rounded bg-black/5 p-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span>
            <strong>Ida:</strong> {cruce.ida.equipoA?.nombre ?? "Por definir"}{" "}
            vs {cruce.ida.equipoB?.nombre ?? (esBye ? "BYE" : "Por definir")}
          </span>
          <span className="font-mono font-semibold">
            {formatearMarcador(cruce.ida.resultadoA, cruce.ida.resultadoB)}
          </span>
        </div>

        {puedeEditar && idaLista && (
          <button
            type="button"
            onClick={() =>
              onSeleccionar(
                aEnfrentamientoDesdeBracket(
                  cruce.ida,
                  faseId,
                  `${instancia}_ida`,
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

      {/*BLoque del partido de vuelta: se abre en modo "eliminacion" vinculando `vueltaDeId` */}
      {!esBye && cruce.vuelta !== null && (
        <div className="rounded bg-black/5 p-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span>
              <strong>Vuelta:</strong>{" "}
              {cruce.vuelta.equipoA?.nombre ?? "Por definir"} vs{" "}
              {cruce.vuelta.equipoB?.nombre ?? "Por definir"}
            </span>
            <span className="font-mono font-semibold">
              {formatearMarcador(
                cruce.vuelta.resultadoA,
                cruce.vuelta.resultadoB,
                "Cargado",
              )}
            </span>
          </div>

          {puedeEditar && vueltaLista && (
            <button
              type="button"
              onClick={() =>
                onSeleccionar(
                  aEnfrentamientoDesdeBracket(
                    cruce.vuelta!,
                    faseId,
                    `${instancia}_vuelta`,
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
}
