import { Link, useParams } from "react-router-dom";

export function GestionTorneoPlaceholder() {
  const { id } = useParams();
  return (
    <div className="container mx-auto max-w-4xl p-6 text-neutroClaro">
      <Link
        to="/torneos"
        className="mb-4 inline-block text-sm text-neutroClaro/80 hover:text-neutroClaro"
      >
        ← Volver a Mis Torneos
      </Link>
      <div className="rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-grafito shadow-sm">
        <h1 className="text-2xl font-bold text-grafito">
          Gestión de Torneo #{id}
        </h1>
        <p className="mt-2 text-sm text-grafito/80">
          El torneo se encuentra en curso. La administración de fases,
          enfrentamientos y tabla de posiciones se habilitará en la siguiente
          etapa.
        </p>
      </div>
    </div>
  );
}
