import { useNavigate, useParams } from "react-router-dom";
import { FixtureView } from "./FixtureView";

export function FixturePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const torneoId = Number(id);

  if (!id || !Number.isInteger(torneoId) || torneoId <= 0) {
    return (
      <div className="mx-auto w-full max-w-6xl p-6">
        <div className="space-y-4 rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-grafito shadow-sm">
          <span className="inline-flex rounded-full border border-peligro/30 bg-peligro/15 px-2.5 py-0.5 text-xs font-semibold text-peligro">
            Enlace inválido
          </span>
          <h2 className="text-xl font-bold text-grafito">
            El ID de torneo no es válido.
          </h2>
          <p className="text-sm text-grafito/75">
            Revisá la dirección del torneo e intentá nuevamente.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-lg bg-azulAcero px-4 py-2 text-sm font-semibold text-neutroClaro transition hover:opacity-95"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return <FixtureView torneoId={torneoId} onVolver={() => navigate("/")} />;
}
