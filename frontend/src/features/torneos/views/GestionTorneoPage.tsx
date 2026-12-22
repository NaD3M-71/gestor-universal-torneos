import { useNavigate, useParams } from "react-router-dom";
import { GestionTorneoView } from "./GestionTorneoView";
import { EstadoError } from "@components/EstadoError";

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
      <EstadoError
        codigo={400}
        titulo="El ID de torneo no es válido."
        mensaje="Verificá el enlace e intentá nuevamente."
        textoVolver="Volver a torneos"
        onVolver={() => navigate("/torneos")}
      />
    );
  }

  return (
    <GestionTorneoView
      torneoId={torneoId}
      onVolver={() => navigate("/torneos")}
    />
  );
}
