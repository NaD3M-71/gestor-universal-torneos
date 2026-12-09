import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type { ModoCargaResultado } from "@features/enfrentamientos/validators/enfrentamiento.validator";
import type { PartidoBracketItem } from "../types/fase.types";
import { aEnfrentamientoDesdeBracket } from "../utils/bracket.helpers";

interface TarjetaPartidoSimpleProps {
  partido: PartidoBracketItem;
  faseId: number;
  instancia: string;
  puedeEditar: boolean;
  onSeleccionar: (partido: Enfrentamiento, modo: ModoCargaResultado) => void;
}

/**
 * Tarjeta para un cruce de eliminación a partido único o pase directo (BYE).
 */
export function TarjetaPartidoSimple({
  partido,
  faseId,
  instancia,
  puedeEditar,
  onSeleccionar,
}: TarjetaPartidoSimpleProps) {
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

  return (
    <div className="space-y-1.5">
      {/* Etiqueta externa sutil igual que R16 · Game 1 */}
      <div className="flex items-center justify-between px-0.5 text-[11px] opacity-65">
        <span>Cruce #{partido.numeroEnRonda}</span>
        {partido.esBye && (
          <span className="font-semibold text-amber-400">BYE</span>
        )}
      </div>

      {/* Caja compacta dividida en dos celdas con columna de marcador a la derecha */}
      <div className="overflow-hidden rounded-md border border-white/25 bg-white/3 text-sm shadow-sm">
        {/* Fila Equipo A */}
        <div
          className={`flex items-stretch justify-between border-b border-white/15 ${
            ganaA ? "bg-emerald-500/15 font-semibold" : ""
          }`}
        >
          <span
            className={`truncate px-3 py-2 ${
              !partido.equipoA ? "italic opacity-55" : ""
            }`}
            title={nombreA}
          >
            {nombreA}
          </span>
          <span className="flex w-10 shrink-0 items-center justify-center border-l border-white/15 font-mono text-xs">
            {partido.resultadoA !== null ? partido.resultadoA : "-"}
          </span>
        </div>

        {/* Fila Equipo B */}
        <div
          className={`flex items-stretch justify-between ${
            ganaB ? "bg-emerald-500/15 font-semibold" : ""
          }`}
        >
          <span
            className={`truncate px-3 py-2 ${
              !partido.equipoB ? "italic opacity-55" : ""
            }`}
            title={nombreB}
          >
            {nombreB}
          </span>
          <span className="flex w-10 shrink-0 items-center justify-center border-l border-white/15 font-mono text-xs">
            {partido.resultadoB !== null ? partido.resultadoB : "-"}
          </span>
        </div>

        {/* Barra de acción discreta integrada abajo cuando corresponde editar */}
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
            className="w-full border-t border-white/15 bg-white/4 px-3 py-1.5 text-center text-xs font-medium transition hover:bg-white/10"
          >
            {partido.ganadorId !== null
              ? "Editar resultado"
              : "Cargar resultado"}
          </button>
        )}
      </div>
    </div>
  );
}
