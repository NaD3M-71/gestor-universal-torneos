import { useNavigate, useParams } from "react-router-dom";
import { GestionTorneoView } from "./GestionTorneoView";

/**
 * Página contenedora de ruta: lee y valida el parámetro `id` de la URL
 * antes de delegar la vista completa a `GestionTorneoView`.
 */
export function GestionTorneoPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const torneoId = Number(id);

  if (!id || !Number.isInteger(torneoId) || torneoId <= 0) {
    return (
      <div className="space-y-3 p-6">
        <p className="text-sm text-red-600">El ID de torneo no es válido.</p>
        <button
          type="button"
          onClick={() => navigate("/torneos")}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Volver a torneos
        </button>
      </div>
    );
  }

  return (
    <GestionTorneoView
      torneoId={torneoId}
      onVolver={() => navigate("/torneos")}
    />
  );
}
