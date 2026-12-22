type VarianteError = "error" | "acceso";

interface EstadoErrorProps {
  titulo: string;
  mensaje?: string;
  codigo?: number | string;
  variante?: VarianteError;
  textoVolver?: string;
  onVolver?: () => void;
  textoSecundario?: string;
  onSecundario?: () => void;
  compacto?: boolean;
}

export function EstadoError({
  titulo,
  mensaje,
  codigo,
  variante = "error",
  textoVolver = "Volver",
  onVolver,
  textoSecundario,
  onSecundario,
}: EstadoErrorProps) {
  const esAcceso = variante === "acceso";

  return (
    <div
      role="alert"
      className="mx-auto flex w-full max-w-2xl flex-col items-start justify-center gap-4 px-6 text-neutroClaro min-h-[60vh]"
    >
      {codigo !== undefined && (
        <span
          className={`font-mono text-4xl font-extrabold tracking-tight sm:text-5xl ${
            esAcceso ? "text-dorado/90" : "text-peligro/90"
          }`}
        >
          {codigo}
        </span>
      )}

      <div
        className={`space-y-1.5 border-l-2 pl-4 ${
          esAcceso ? "border-dorado" : "border-peligro"
        }`}
      >
        <h2 className="text-lg font-bold text-neutroClaro sm:text-xl">
          {titulo}
        </h2>
        {mensaje && <p className="text-sm text-neutroClaro/70">{mensaje}</p>}
      </div>

      {(onVolver || onSecundario) && (
        <div className="flex flex-wrap gap-3 pt-1">
          {onVolver && (
            <button
              type="button"
              onClick={onVolver}
              className="rounded-lg bg-azulAcero px-4 py-2 text-sm font-semibold text-neutroClaro transition hover:opacity-90"
            >
              {textoVolver}
            </button>
          )}

          {onSecundario && textoSecundario && (
            <button
              type="button"
              onClick={onSecundario}
              className="rounded-lg border border-neutroClaro/25 px-4 py-2 text-sm font-medium text-neutroClaro/85 transition hover:bg-neutroClaro/10"
            >
              {textoSecundario}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
