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

  return (
    <div className="rounded-lg border p-3 text-sm">
      {/* Cabecera: número de cruce en la ronda y etiqueta de BYE si aplica */}
      <div className="mb-1 flex items-center justify-between text-xs opacity-65">
        <span>Cruce #{partido.numeroEnRonda}</span>
        {partido.esBye && (
          <span className="font-semibold">Pase directo (BYE)</span>
        )}
      </div>

      {/* Marcadores de ambos participantes; se resalta en negrita quien figura como `ganadorId` */}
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

      {/* Botón: adapta el `PartidoBracketItem` a `Enfrentamiento` y abre el flujo en modo "eliminacion" */}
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
