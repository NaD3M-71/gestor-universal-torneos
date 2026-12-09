import { useMemo } from "react";
import {
  createColumnHelper,
  flexRender,
  tableFeatures,
  useTable,
  type TableFeatures,
} from "@tanstack/react-table";
import type { FilaPosicion } from "../types/fase.types";
// Importamos el hook que encapsula la agrupación y detección de grupos
import { useTablaPosiciones } from "../hooks/useTablaPosiciones";

export interface TablaPosicionesFaseProps {
  filas: FilaPosicion[];
  lineaDeCorte?: number | null;
  comentarioDesempate?: string | null;
  cargando?: boolean;
}

// En TanStack Table v9, las características son opt-in y se declaran con `tableFeatures(...)`.
// Pasar `{}` indica que esta tabla solo usa el comportamiento base (sin ordenamiento,
// filtrado ni paginación extra)
const features = tableFeatures({});
const columnHelper = createColumnHelper<TableFeatures, FilaPosicion>();

function SubtablaGrupo({
  titulo,
  filas,
  lineaDeCorte,
}: {
  titulo: string | null;
  filas: FilaPosicion[];
  lineaDeCorte?: number | null;
}) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("posicion", {
          header: "#",
          cell: (info) => (
            <span className="font-semibold">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor("nombre", {
          header: "Equipo",
          cell: (info) => (
            <span className="font-medium">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor("pj", { header: "PJ" }),
        columnHelper.accessor("pg", { header: "PG" }),
        columnHelper.accessor("pe", { header: "PE" }),
        columnHelper.accessor("pp", { header: "PP" }),
        columnHelper.accessor("aFavor", { header: "GF" }),
        columnHelper.accessor("enContra", { header: "GC" }),
        columnHelper.accessor("diferencia", {
          header: "DG",
          cell: (info) => {
            const val = info.getValue();
            // Muestra "+" delante de diferencias positivas para facilitar lectura
            return <span>{val > 0 ? `+${val}` : val}</span>;
          },
        }),
        columnHelper.accessor("ventajaDesempate", {
          header: "VD",
          cell: (info) => {
            const val = info.getValue();
            // Evita ruido visual cuando no hubo ajuste por desempate manual
            return val !== 0 ? (
              <span>{val}</span>
            ) : (
              <span className="opacity-50">-</span>
            );
          },
        }),
        columnHelper.accessor("puntos", {
          header: "Pts",
          cell: (info) => <span className="font-bold">{info.getValue()}</span>,
        }),
      ]),
    [],
  );

  // Instancia la tabla de TanStack Table para las filas de este grupo (`data: filas`).
  // Al no registrar features de ordenamiento/filtrado en `features`, las filas se muestran en el orden recibido.
  const table = useTable<TableFeatures, FilaPosicion>({
    features,
    data: filas,
    columns,
  });

  return (
    <div className="space-y-2">
      {titulo !== null && (
        <h4 className="text-sm font-semibold uppercase tracking-wide">
          {titulo}
        </h4>
      )}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-black/5 text-xs uppercase">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-3 py-2 font-medium">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y">
            {/* `getRowModel().rows` entrega las filas procesadas por la instancia de tabla. */}
            {table.getRowModel().rows.map((row) => {
              const fila = row.original;

              // Evalúa si la posición del equipo entra dentro del cupo de clasificación
              const clasifica =
                lineaDeCorte !== null &&
                lineaDeCorte !== undefined &&
                lineaDeCorte > 0 &&
                fila.posicion <= lineaDeCorte;

              return (
                <tr
                  key={row.id}
                  className={clasifica ? "bg-emerald-500/10" : undefined}
                >
                  {row.getAllCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-2">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TablaPosicionesFase({
  filas,
  lineaDeCorte = null,
  comentarioDesempate = null,
  cargando = false,
}: TablaPosicionesFaseProps) {
  // Delegamos la agrupación por `grupo` y la detección `tieneGrupos` al hook
  const { grupos, tieneGrupos } = useTablaPosiciones(filas);

  if (cargando) {
    return (
      <div className="rounded-lg border p-4 text-sm opacity-75">
        Cargando tabla de posiciones...
      </div>
    );
  }

  if (filas.length === 0) {
    return (
      <div className="rounded-lg border p-4 text-sm opacity-75">
        Todavía no hay datos para mostrar en la tabla de posiciones.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comentarioDesempate && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
          <strong>Criterio de desempate aplicado:</strong> {comentarioDesempate}
        </div>
      )}

      {/* Renderiza una subtabla por cada entrada [grupoId, filasGrupo] devuelta por el hook */}
      <div className="space-y-6">
        {grupos.map(([grupoId, filasGrupo]) => (
          //En formato grupos, tieneGrupos es true, cada SubtablaGrupo recibe
          // titulo="Grupo 1", "Grupo 2", etc.
          <SubtablaGrupo
            key={grupoId ?? "general"}
            titulo={tieneGrupos ? `Grupo ${grupoId ?? "-"}` : null}
            filas={filasGrupo}
            lineaDeCorte={lineaDeCorte}
          />
        ))}
      </div>

      {/* Aclara si el corte aplica por grupo o sobre la tabla general */}
      {lineaDeCorte !== null &&
        lineaDeCorte !== undefined &&
        lineaDeCorte > 0 && (
          <p className="text-xs opacity-70">
            Filas resaltadas: clasifican los primeros {lineaDeCorte}{" "}
            {tieneGrupos ? "por grupo" : "de la tabla"}.
          </p>
        )}
    </div>
  );
}
