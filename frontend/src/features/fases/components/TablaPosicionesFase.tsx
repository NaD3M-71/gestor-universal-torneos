import { useMemo } from "react";
import {
  createColumnHelper,
  flexRender,
  tableFeatures,
  useTable,
  type TableFeatures,
} from "@tanstack/react-table";
import type { FilaPosicion } from "../types/fase.types";

export interface TablaPosicionesFaseProps {
  filas: FilaPosicion[];
  lineaDeCorte?: number | null;
  comentarioDesempate?: string | null;
  cargando?: boolean;
}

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
            return <span>{val > 0 ? `+${val}` : val}</span>;
          },
        }),
        columnHelper.accessor("ventajaDesempate", {
          header: "VD",
          cell: (info) => {
            const val = info.getValue();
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
            {table.getRowModel().rows.map((row) => {
              const fila = row.original;
              const clasifica =
                lineaDeCorte !== null &&
                lineaDeCorte !== undefined &&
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
  const grupos = useMemo(() => {
    const mapa = new Map<number | null, FilaPosicion[]>();
    for (const fila of filas) {
      const key = fila.grupo ?? null;
      const lista = mapa.get(key) ?? [];
      lista.push(fila);
      mapa.set(key, lista);
    }
    return [...mapa.entries()].sort(([a], [b]) => (a ?? 0) - (b ?? 0));
  }, [filas]);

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

  const tieneGrupos = grupos.some(([grupoId]) => grupoId !== null);

  return (
    <div className="space-y-4">
      {comentarioDesempate && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
          <strong>Criterio de desempate aplicado:</strong> {comentarioDesempate}
        </div>
      )}

      <div className="space-y-6">
        {grupos.map(([grupoId, filasGrupo]) => (
          <SubtablaGrupo
            key={grupoId ?? "general"}
            titulo={tieneGrupos ? `Grupo ${grupoId ?? "-"}` : null}
            filas={filasGrupo}
            lineaDeCorte={lineaDeCorte}
          />
        ))}
      </div>

      {lineaDeCorte !== null && lineaDeCorte !== undefined && (
        <p className="text-xs opacity-70">
          Filas resaltadas: clasifican los primeros {lineaDeCorte}{" "}
          {tieneGrupos ? "por grupo" : "de la tabla"}.
        </p>
      )}
    </div>
  );
}
