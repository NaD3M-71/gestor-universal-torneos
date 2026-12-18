import { useNavigate } from "react-router-dom";

interface NoEncontradoViewProps {
  titulo?: string;
  mensaje?: string;
  destinoPrincipal?: string;
  textoBotonPrincipal?: string;
}

export function NoEncontradoView({
  titulo = "Página no encontrada",
  mensaje = "La dirección que ingresaste no existe o ya no está disponible.",
  destinoPrincipal = "/",
  textoBotonPrincipal = "Ir al inicio",
}: NoEncontradoViewProps) {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-start justify-center gap-4 px-6 text-neutroClaro">
      <span className="font-mono text-4xl font-extrabold tracking-tight text-dorado/90 sm:text-5xl">
        404
      </span>

      <div className="space-y-1.5 border-l-2 border-azulAcero pl-4">
        <h1 className="text-lg sm:text-xl font-bold text-neutroClaro">
          {titulo}
        </h1>
        <p className="text-sm text-neutroClaro/70">{mensaje}</p>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate(destinoPrincipal)}
          className="rounded-lg bg-azulAcero px-5 py-2 text-sm font-semibold text-neutroClaro transition hover:opacity-90"
        >
          {textoBotonPrincipal}
        </button>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg border border-neutroClaro/25 px-5 py-2.5 text-sm font-medium text-neutroClaro/85 transition hover:bg-neutroClaro/10"
        >
          Volver atrás
        </button>
      </div>
    </div>
  );
}
