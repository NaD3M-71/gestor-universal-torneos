import React, { useMemo } from "react";
import {
  createColumnHelper,
  flexRender,
  tableFeatures,
  useTable,
  type TableFeatures,
} from "@tanstack/react-table";
import type { EstadoTorneo, Torneo } from "../types/torneo.types";
import type { AccionTablaTorneo } from "../hooks/useMisTorneos";
import { copiarEnlacePublicoTorneo } from "../utils/enlacePublico";

interface TablaTorneosProps {
  torneos: Torneo[];
  onAccion: (torneo: Torneo, accion?: AccionTablaTorneo) => void;
}

const features = tableFeatures({});
const columnHelper = createColumnHelper<TableFeatures, Torneo>(); //crea un asistente tipado con la interfaz Torneo

const estadoBadgeStyles: Record<EstadoTorneo, string> = {
  en_curso: "bg-verdeVictoria/15 text-verdeVictoria border-verdeVictoria/30",
  borrador: "bg-alerta/20 text-grafito border-alerta/40",
  finalizado: "bg-azulAcero/15 text-azulAcero border-azulAcero/30",
  cancelado: "bg-peligro/15 text-peligro border-peligro/30",
};

const formatEnumLabel = (valor: string) => valor.replaceAll("_", " ");

export const TablaTorneos: React.FC<TablaTorneosProps> = ({
  torneos,
  onAccion,
}) => {
  const [copiadoTorneoId, setCopiadoTorneoId] = React.useState<number | null>(
    null,
  );
  const timeoutRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopiarEnlace = async (torneoId: number) => {
    const { ok } = await copiarEnlacePublicoTorneo(torneoId);
    if (!ok) {
      return;
    }

    setCopiadoTorneoId(torneoId);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setCopiadoTorneoId((actual) => (actual === torneoId ? null : actual));
    }, 2000);
  };

  const columns = useMemo(
    () =>
      columnHelper.columns([
        // vincula la columna directamente a una propiedad de Torneo ("nombre")
        columnHelper.accessor("nombre", {
          header: "Nombre",
          cell: (info) => (
            <span
              className="block max-w-xs truncate font-semibold text-grafito"
              title={info.getValue()}
            >
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("formato", {
          header: "Formato",
          cell: (info) => (
            <span className="text-xs capitalize text-grafito/80">
              {formatEnumLabel(info.getValue())}
            </span>
          ),
        }),
        columnHelper.accessor("sistemaPuntuacion", {
          header: "Puntuación",
          cell: (info) => (
            <span className="text-xs capitalize text-grafito/80">
              {formatEnumLabel(info.getValue())}
            </span>
          ),
        }),
        columnHelper.accessor("cantidadParticipantes", {
          header: "Equipos",
          cell: (info) => (
            <span className="block text-center text-xs font-medium text-grafito">
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("cantidadGrupos", {
          header: "Grupos",
          cell: (info) => (
            <span className="block text-center text-xs text-grafito/80">
              {info.getValue() ?? "-"}
            </span>
          ),
        }),
        columnHelper.accessor("fechaInicio", {
          header: "Inicio",
          cell: (info) => {
            const fecha = info.getValue();
            return (
              <span className="whitespace-nowrap text-xs text-grafito/80">
                {fecha ? new Date(fecha).toLocaleDateString() : "Sin definir"}
              </span>
            );
          },
        }),
        columnHelper.accessor("estado", {
          header: "Estado",
          cell: (info) => {
            const estado = info.getValue();
            return (
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${estadoBadgeStyles[estado]}`}
              >
                {formatEnumLabel(estado)}
              </span>
            );
          },
        }),
        columnHelper.display({
          id: "acciones",
          header: () => <span className="block text-right">Acciones</span>,
          cell: ({ row }) => {
            const torneo = row.original;

            return (
              <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                {(torneo.estado === "en_curso" ||
                  torneo.estado === "finalizado") && (
                  <button
                    type="button"
                    onClick={() => void handleCopiarEnlace(torneo.id)}
                    title="Copiar enlace público"
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                      copiadoTorneoId === torneo.id
                        ? "border-verdeVictoria/40 bg-verdeVictoria/15 text-verdeVictoria"
                        : "border-azulAcero/30 bg-azulAcero/10 text-azulAcero hover:bg-azulAcero/20 px-3"
                    }`}
                  >
                    {copiadoTorneoId === torneo.id ? "✔️" : "📋"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onAccion(torneo, "ver")}
                  className="rounded-md border border-grafito/20 bg-neutroClaro px-2.5 py-1 text-xs font-medium text-grafito transition hover:bg-grafito/5"
                >
                  Ver
                </button>

                {torneo.estado === "borrador" && (
                  <button
                    type="button"
                    onClick={() => onAccion(torneo, "configurar")}
                    className="rounded-md bg-azulAcero px-2.5 py-1 text-xs font-semibold text-neutroClaro transition hover:opacity-95"
                  >
                    Configurar
                  </button>
                )}

                {torneo.estado === "en_curso" && (
                  <button
                    type="button"
                    onClick={() => onAccion(torneo, "administrar")}
                    className="rounded-md bg-verdeVictoria px-2.5 py-1 text-xs font-semibold text-neutroClaro transition hover:opacity-95"
                  >
                    Administrar
                  </button>
                )}
              </div>
            );
          },
        }),
      ]),
    [onAccion, copiadoTorneoId],
  );

  const table = useTable<TableFeatures, Torneo>({
    features: features,
    data: torneos,
    columns,
  });

  if (torneos.length === 0) {
    return (
      <div className="rounded-xl border border-grafito/15 bg-neutroClaro py-10 text-center shadow-sm">
        <p className="text-sm text-grafito/70">
          No hay torneos en esta sección.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-grafito/15 bg-neutroClaro shadow-sm">
      <table className="w-full min-w-195 divide-y divide-grafito/15">
        <thead className="bg-grafito/5">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-grafito/75"
                >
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

        <tbody className="divide-y divide-grafito/10 bg-neutroClaro">
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-grafito/3">
              {row.getAllCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3 text-sm text-grafito">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
