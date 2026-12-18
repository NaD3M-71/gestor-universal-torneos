interface ModalComentarioDesempateProps {
  abierto: boolean;
  tituloSerie: string;
  comentario: string;
  onCerrar: () => void;
}

export function ModalComentarioDesempate({
  abierto,
  tituloSerie,
  comentario,
  onCerrar,
}: ModalComentarioDesempateProps) {
  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-grafito/80 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Comentario de desempate - ${tituloSerie}`}
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-md space-y-4 rounded-xl border border-neutroClaro/20 bg-grafito p-5 text-neutroClaro shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutroClaro/15 pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-dorado">
              Detalle de desempate
            </span>
            <h3 className="text-base font-bold text-neutroClaro">
              {tituloSerie}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar modal"
            className="rounded-lg border border-neutroClaro/20 px-2.5 py-1 text-xs font-medium text-neutroClaro/80 transition hover:bg-neutroClaro/10"
          >
            ✕
          </button>
        </div>

        <div className="max-h-60 overflow-y-auto rounded-lg border border-neutroClaro/10 bg-neutroClaro/5 p-3.5 text-sm leading-relaxed text-neutroClaro/90 wrap-anywhere">
          {comentario}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg bg-azulAcero px-4 py-2 text-sm font-semibold text-neutroClaro transition hover:opacity-95"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
