import { useFormularioDesempate } from "../hooks/useFormularioDesempate";
import type {
  EmpateRelevante,
  ResolverDesempateDTO,
} from "../types/fase.types";

interface TarjetaEmpateProps {
  empate: EmpateRelevante;
  indice: number;
  enviando: boolean;
  onGuardar: (payload: ResolverDesempateDTO) => Promise<void> | void;
}

/**
 * Tarjeta interactiva para resolver un bloque de equipos empatados en puntos
 * Permite reordenar manualmente de mejor a peor puesto, ver los enfrentamientos
 * directos entre ellos, agregar un comentario opcional y guardar el orden.
 */
export function TarjetaEmpate({
  empate,
  indice,
  enviando,
  onGuardar,
}: TarjetaEmpateProps) {
  // Delega el estado del orden, comentario, errores, movimiento y validación Zod al hook
  const {
    ordenIds,
    mapaEquipos,
    comentario,
    error,
    setComentario,
    mover,
    handleConfirmar,
  } = useFormularioDesempate(empate, onGuardar);

  return (
    <div className="space-y-3 rounded-lg border border-amber-500/40 bg-amber-500/5 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold">
          Empate #{indice + 1}
          {empate.grupo !== null ? ` · Grupo ${empate.grupo}` : ""} · Puestos{" "}
          {empate.desdePosicion}° a {empate.hastaPosicion}° ({empate.puntos}{" "}
          pts)
        </span>
        <span className="text-xs opacity-75">
          Ordená de arriba (mejor) hacia abajo (peor)
        </span>
      </div>

      {/* Lista reordenable mediante botones ↑ y ↓ */}
      <ul className="space-y-1.5">
        {ordenIds.map((equipoId, idx) => {
          const equipo = mapaEquipos.get(equipoId);
          const diferencia = equipo?.diferencia ?? 0;
          return (
            <li
              key={equipoId}
              className="flex items-center justify-between rounded-lg border bg-white px-3 py-2 text-gray-900"
            >
              <span className="text-sm font-medium">
                {idx + 1}. {equipo?.nombre ?? `Equipo #${equipoId}`}{" "}
                <span className="text-xs opacity-65">
                  (DG {diferencia > 0 ? `+${diferencia}` : diferencia})
                </span>
              </span>

              <div className="flex gap-1">
                {/* Deshabilita subir si ya está primero (`idx === 0`) o si se está guardando */}
                <button
                  type="button"
                  disabled={idx === 0 || enviando}
                  onClick={() => mover(idx, -1)}
                  className="rounded border px-2 py-0.5 text-xs disabled:opacity-40"
                >
                  ↑
                </button>
                {/* Deshabilita bajar si ya está último (`idx === ordenIds.length - 1`) o enviando */}
                <button
                  type="button"
                  disabled={idx === ordenIds.length - 1 || enviando}
                  onClick={() => mover(idx, 1)}
                  className="rounded border px-2 py-0.5 text-xs disabled:opacity-40"
                >
                  ↓
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Cruces entre los equipos empatados para orientar la decisión */}
      {empate.directos.length > 0 && (
        <div className="text-xs opacity-80">
          <strong>Cruces directos entre empatados:</strong>{" "}
          {empate.directos
            .map((d) => {
              const nombreEqA =
                d.equipoAId !== null
                  ? (mapaEquipos.get(d.equipoAId)?.nombre ??
                    `Equipo #${d.equipoAId}`)
                  : "Equipo";
              const nombreEqB =
                d.equipoBId !== null
                  ? (mapaEquipos.get(d.equipoBId)?.nombre ??
                    `Equipo #${d.equipoBId}`)
                  : "Equipo";
              return `${nombreEqA} ${d.resultadoA ?? "-"} - ${d.resultadoB ?? "-"} ${nombreEqB}`;
            })
            .join(" · ")}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium">
          Comentario de desempate (opcional)
        </label>
        <input
          type="text"
          maxLength={250}
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          placeholder="Ej: Resultado entre sí o fair play"
          className="mt-1 w-full rounded-lg border bg-white px-3 py-1.5 text-xs text-gray-900"
        />
      </div>

      {/* Mensaje de error de validación devuelto por el hook (si existe) */}
      {error && <p className="text-xs text-red-600">{error}</p>}

      {/* Dispara validación Zod + mapeo a DTO + callback `onGuardar` */}
      <button
        type="button"
        disabled={enviando}
        onClick={handleConfirmar}
        className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50"
      >
        {enviando ? "Aplicando desempate..." : "Guardar orden de desempate"}
      </button>
    </div>
  );
}
