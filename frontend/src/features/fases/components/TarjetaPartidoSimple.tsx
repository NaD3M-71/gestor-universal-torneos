import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type { ModoCargaResultado } from "@features/enfrentamientos/validators/enfrentamiento.validator";
import type { PartidoBracketItem } from "../types/fase.types";
import {
  aEnfrentamientoDesdeBracket,
  obtenerNombreGanadorEnfrentamiento,
} from "../utils/bracket.helpers";

interface TarjetaPartidoSimpleProps {
  partido: PartidoBracketItem;
  faseId: number;
  instancia: string;
  puedeEditar: boolean;
  onSeleccionar?: (partido: Enfrentamiento, modo: ModoCargaResultado) => void;
  onVerComentario?: (tituloSerie: string, comentario: string) => void;
}

const UMBRAL_COMENTARIO_LARGO = 40;

/**
 * Tarjeta para un cruce de eliminación a partido único o pase directo (BYE).
 */
export function TarjetaPartidoSimple({
  partido,
  faseId,
  instancia,
  puedeEditar,
  onSeleccionar,
  onVerComentario,
}: TarjetaPartidoSimpleProps) {
  const esBye = partido.esBye;

  // Si un equipo aún no salió de la ronda anterior, queda como "Por definir" o "BYE" si es pase directo
  const nombreA = partido.equipoA?.nombre ?? "Por definir";
  const nombreB =
    partido.equipoB?.nombre ?? (partido.esBye ? "BYE" : "Por definir");

  // Solo habilitamos la acción si hay dos equipos reales definidos y no es BYE
  const equiposListos =
    !partido.esBye &&
    partido.equipoA?.id !== undefined &&
    partido.equipoB?.id !== undefined;

  const ganaA =
    partido.ganadorId !== null && partido.ganadorId === partido.equipoA?.id;
  const ganaB =
    partido.ganadorId !== null && partido.ganadorId === partido.equipoB?.id;

  const hayEmpateMarcador =
    !esBye &&
    partido.resultadoA !== null &&
    partido.resultadoB !== null &&
    partido.resultadoA === partido.resultadoB;

  const comentarioPersonalizado = partido.comentario?.trim() || "";

  const mostrarNotaDesempate =
    (partido.ganadorId !== null && hayEmpateMarcador) ||
    Boolean(comentarioPersonalizado);

  const textoComentario =
    comentarioPersonalizado ||
    "Clasificación definida por criterio de desempate.";
  const tieneComentarioLargo = textoComentario.length > UMBRAL_COMENTARIO_LARGO;

  const tituloCruce = `Cruce #${partido.numeroEnRonda} · ${nombreA} vs ${nombreB}`;

  return (
    <div className="space-y-1.5">
      {/* Etiqueta externa sutil igual que R16 · Game 1 */}
      <div className="flex items-center justify-between px-0.5 text-[11px] text-neutroClaro/65">
        <span>Cruce #{partido.numeroEnRonda}</span>
        {partido.esBye ? (
          <span className="font-semibold text-dorado">BYE</span>
        ) : partido.ganadorId !== null ? (
          <span className="truncate font-semibold text-dorado">
            Avanza: {obtenerNombreGanadorEnfrentamiento(partido)}
          </span>
        ) : (
          <span>Pendiente</span>
        )}
      </div>

      {/* Caja compacta dividida en dos celdas con columna de marcador a la derecha */}
      <div className="overflow-hidden rounded-lg border border-neutroClaro/20 bg-neutroClaro text-grafito shadow-sm">
        {/* Fila Equipo A */}
        <div
          className={`flex items-stretch justify-between border-b border-grafito/10 ${
            ganaA ? "bg-verdeVictoria/15 font-semibold" : ""
          }`}
        >
          <span
            className={`truncate px-3 py-2 ${
              !partido.equipoA ? "italic text-grafito/55" : ""
            }`}
            title={nombreA}
          >
            {nombreA}
          </span>
          <span className="flex w-10 shrink-0 items-center justify-center border-l border-grafito/10 bg-grafito/4 font-mono text-xs font-semibold">
            {partido.resultadoA !== null ? partido.resultadoA : "-"}
          </span>
        </div>

        {/* Fila Equipo B */}
        <div
          className={`flex items-stretch justify-between ${
            ganaB ? "bg-verdeVictoria/15 font-semibold" : ""
          }`}
        >
          <span
            className={`truncate px-3 py-2 ${
              !partido.equipoB ? "italic text-grafito/55" : ""
            }`}
            title={nombreB}
          >
            {nombreB}
          </span>
          <span className="flex w-10 shrink-0 items-center justify-center border-l border-grafito/10 bg-grafito/4 font-mono text-xs font-semibold">
            {partido.resultadoB !== null ? partido.resultadoB : "-"}
          </span>
        </div>

        {/* Barra de acción discreta integrada abajo cuando corresponde editar */}
        {puedeEditar && equiposListos && onSeleccionar && (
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
            className="w-full border-t border-grafito/10 bg-azulAcero/10 px-3 py-1.5 text-center text-xs font-semibold text-azulAcero transition hover:bg-azulAcero/20"
          >
            {partido.ganadorId !== null
              ? "Editar resultado"
              : "Cargar resultado"}
          </button>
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
                onClick={() => onVerComentario(tituloCruce, textoComentario)}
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
