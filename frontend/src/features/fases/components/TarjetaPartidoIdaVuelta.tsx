import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type { ModoCargaResultado } from "@features/enfrentamientos/validators/enfrentamiento.validator";
import type { CruceIdaYVuelta } from "../types/fase.types";
import {
  aEnfrentamientoDesdeBracket,
  obtenerNombreGanadorSerie,
} from "../utils/bracket.helpers";

interface TarjetPartidoIdaVueltaProps {
  cruce: CruceIdaYVuelta;
  faseId: number;
  instancia: string;
  puedeEditar: boolean;
  onSeleccionar?: (partido: Enfrentamiento, modo: ModoCargaResultado) => void;
  onVerComentario?: (tituloSerie: string, comentario: string) => void;
}

const UMBRAL_COMENTARIO_LARGO = 40;
/**
 * Tarjeta para una serie eliminatoria de ida y vuelta (o pase directo (BYE) si `cruce.vuelta` es `null`).
 */
export function TarjetaPartidoIdaVuelta({
  cruce,
  faseId,
  instancia,
  puedeEditar,
  onSeleccionar,
  onVerComentario,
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

  const hayResultadosCompletos =
    !esBye &&
    cruce.ida.resultadoA !== null &&
    cruce.ida.resultadoB !== null &&
    cruce.vuelta !== null &&
    cruce.vuelta.resultadoA !== null &&
    cruce.vuelta.resultadoB !== null;

  const globalA = hayResultadosCompletos
    ? cruce.ida.resultadoA! + cruce.vuelta!.resultadoB!
    : null;
  const globalB = hayResultadosCompletos
    ? cruce.ida.resultadoB! + cruce.vuelta!.resultadoA!
    : null;

  const hayEmpateGlobal = hayResultadosCompletos && globalA === globalB;

  const comentarioPersonalizado =
    cruce.vuelta?.comentario?.trim() || cruce.ida.comentario?.trim() || "";

  const mostrarNotaDesempate =
    (cruce.ganadorId !== null && hayEmpateGlobal) ||
    Boolean(comentarioPersonalizado);

  const textoComentario =
    comentarioPersonalizado ||
    "Clasificación definida por criterio de desempate.";

  const tieneComentarioLargo = textoComentario.length > UMBRAL_COMENTARIO_LARGO;

  const tituloSerie = `Serie #${cruce.numeroEnRonda} · ${nombreA} vs ${nombreB}`;

  return (
    <div className="space-y-1.5">
      {/* Cabecera externa sutil */}
      <div className="flex items-center justify-between gap-2 px-0.5 text-[11px] text-neutroClaro/70">
        <span>Serie #{cruce.numeroEnRonda}</span>
        {esBye ? (
          <span className="font-semibold text-dorado">BYE</span>
        ) : cruce.ganadorId !== null ? (
          <span className="truncate font-semibold text-dorado">
            Avanza: {obtenerNombreGanadorSerie(cruce)}
          </span>
        ) : (
          <span>Pendiente</span>
        )}
      </div>

      {/* Caja compacta de la serie con columnas de Ida y Vuelta */}
      <div className="overflow-hidden rounded-lg border border-neutroClaro/20 bg-neutroClaro text-grafito shadow-sm">
        {/* Fila Equipo A */}
        <div
          className={`flex items-stretch justify-between border-b border-grafito/10 ${
            ganaA ? "bg-verdeVictoria/15 font-semibold" : ""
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
          <div className="flex shrink-0 font-mono text-xs font-semibold">
            <span
              title="Marcador Ida"
              className="flex w-9 items-center justify-center border-l border-grafito/10 bg-grafito/4"
            >
              {cruce.ida.resultadoA !== null ? cruce.ida.resultadoA : "-"}
            </span>
            {!esBye && (
              <span
                title="Marcador Vuelta"
                className="flex w-9 items-center justify-center border-l border-grafito/10 bg-grafito/8"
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
            ganaB ? "bg-verdeVictoria/15 font-semibold" : ""
          }`}
        >
          <span
            className={`truncate px-3 py-2 ${
              !cruce.ida.equipoB ? "italic text-grafito/55" : ""
            }`}
            title={nombreB}
          >
            {nombreB}
          </span>
          <div className="flex shrink-0 font-mono text-xs font-semibold">
            <span
              title="Marcador Ida"
              className="flex w-9 items-center justify-center border-l border-grafito/10 bg-grafito/4"
            >
              {cruce.ida.resultadoB !== null ? cruce.ida.resultadoB : "-"}
            </span>
            {!esBye && (
              <span
                title="Marcador Vuelta"
                className="flex w-9 items-center justify-center border-l border-grafito/10 bg-grafito/8"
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
        {puedeEditar && (idaLista || vueltaLista) && onSeleccionar && (
          <div className="grid grid-cols-2 divide-x divide-grafito/10 border-t border-grafito/10 bg-azulAcero/10 text-xs">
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
                className="px-2 py-1.5 font-semibold text-azulAcero transition hover:bg-azulAcero/20"
              >
                {cruce.ida.resultadoA !== null ? "Editar ida" : "Cargar ida"}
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
                className="px-2 py-1.5 font-semibold text-azulAcero transition hover:bg-azulAcero/20"
              >
                {cruce.ganadorId !== null ? "Editar vuelta" : "Cargar vuelta"}
              </button>
            )}
          </div>
        )}
      </div>
      {mostrarNotaDesempate ? (
        <div className="relative z-10 overflow-hidden rounded-lg border border-verdeVictoria/50 bg-grafito/95 px-2.5 py-1.5 text-[11px] leading-snug text-neutroClaro/90">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="min-w-0 flex-1 truncate">
              <span className="font-semibold text-verdeVictoria">
                Desempate:
              </span>{" "}
              <span>{textoComentario}</span>
            </div>
            {tieneComentarioLargo && onVerComentario && (
              <button
                type="button"
                onClick={() => onVerComentario(tituloSerie, textoComentario)}
                className="shrink-0 font-semibold text-verdeVictoria underline underline-offset-2 transition hover:opacity-85"
              >
                Leer más
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none invisible rounded-lg border border-transparent px-2.5 py-1.5 text-[11px] leading-snug"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="truncate">Desempate: placeholder</div>
            <span>Leer más</span>
          </div>
        </div>
      )}
    </div>
  );
}
