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

  const nombreA = cruce.ida.equipoA?.nombre ?? "Por definir";
  const nombreB = cruce.ida.equipoB?.nombre ?? (esBye ? "BYE" : "Por definir");

  const ganaA =
    cruce.ganadorId !== null && cruce.ganadorId === cruce.ida.equipoA?.id;
  const ganaB =
    cruce.ganadorId !== null && cruce.ganadorId === cruce.ida.equipoB?.id;

  return (
    <div className="space-y-1.5">
      {/* Cabecera externa sutil */}
      <div className="flex items-center justify-between gap-2 px-0.5 text-[11px] opacity-70">
        <span>Serie #{cruce.numeroEnRonda}</span>
        {esBye ? (
          <span className="font-semibold text-amber-400">BYE</span>
        ) : cruce.ganadorId !== null ? (
          <span className="truncate font-semibold text-emerald-400">
            Avanza: {obtenerNombreGanadorSerie(cruce)}
          </span>
        ) : (
          <span>Pendiente</span>
        )}
      </div>

      {/* Caja compacta de la serie con columnas de Ida y Vuelta */}
      <div className="overflow-hidden rounded-md border border-white/25 bg-white/3 text-sm shadow-sm">
        {/* Fila Equipo A */}
        <div
          className={`flex items-stretch justify-between border-b border-white/15 ${
            ganaA ? "bg-emerald-500/15 font-semibold" : ""
          }`}
        >
          <span
            className={`truncate px-3 py-2 ${
              !cruce.ida.equipoA ? "italic opacity-55" : ""
            }`}
            title={nombreA}
          >
            {nombreA}
          </span>
          <div className="flex shrink-0 font-mono text-xs">
            <span
              title="Marcador Ida"
              className="flex w-9 items-center justify-center border-l border-white/15"
            >
              {cruce.ida.resultadoA !== null ? cruce.ida.resultadoA : "-"}
            </span>
            {!esBye && (
              <span
                title="Marcador Vuelta"
                className="flex w-9 items-center justify-center border-l border-white/15 bg-white/2"
              >
                {cruce.vuelta?.resultadoB !== null &&
                cruce.vuelta?.resultadoB !== undefined
                  ? cruce.vuelta.resultadoB
                  : "-"}
              </span>
            )}
          </div>
        </div>

        {/* Fila Equipo B */}
        <div
          className={`flex items-stretch justify-between ${
            ganaB ? "bg-emerald-500/15 font-semibold" : ""
          }`}
        >
          <span
            className={`truncate px-3 py-2 ${
              !cruce.ida.equipoB ? "italic opacity-55" : ""
            }`}
            title={nombreB}
          >
            {nombreB}
          </span>
          <div className="flex shrink-0 font-mono text-xs">
            <span
              title="Marcador Ida"
              className="flex w-9 items-center justify-center border-l border-white/15"
            >
              {cruce.ida.resultadoB !== null ? cruce.ida.resultadoB : "-"}
            </span>
            {!esBye && (
              <span
                title="Marcador Vuelta"
                className="flex w-9 items-center justify-center border-l border-white/15 bg-white/2"
              >
                {cruce.vuelta?.resultadoA !== null &&
                cruce.vuelta?.resultadoA !== undefined
                  ? cruce.vuelta.resultadoA
                  : "-"}
              </span>
            )}
          </div>
        </div>

        {/* Acciones compactas de Ida y Vuelta cuando corresponde editar */}
        {puedeEditar && (idaLista || vueltaLista) && (
          <div className="grid grid-cols-2 divide-x divide-white/15 border-t border-white/15 bg-white/4 text-xs">
            {idaLista && (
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
                className="px-2 py-1.5 font-medium transition hover:bg-white/10"
              >
                {cruce.ida.resultadoA !== null
                  ? `Ida (${formatearMarcador(cruce.ida.resultadoA, cruce.ida.resultadoB)})`
                  : "Cargar ida"}
              </button>
            )}

            {vueltaLista && (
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
                className="px-2 py-1.5 font-medium transition hover:bg-white/10"
              >
                {cruce.ganadorId !== null ? "Editar vuelta" : "Cargar vuelta"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
