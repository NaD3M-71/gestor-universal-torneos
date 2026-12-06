import { Link } from "react-router-dom";
import { useAuthStore } from "@features/auth/stores/useAuthStore";

export function HomeView() {
  const usuario = useAuthStore((state) => state.usuario);

  return (
    <section className="flex flex-1 flex-col items-center justify-center bg-grafito px-6 py-16 text-center text-neutroClaro">
      <div className="max-w-3xl space-y-6">
        <h1 className="text-5xl font-extrabold tracking-tight text-dorado drop-shadow-lg md:text-6xl">
          Forja la Gloria de tus Torneos
        </h1>
        <p className="text-lg font-light leading-relaxed text-neutroClaro/80 md:text-xl">
          La plataforma definitiva para administrar competencias, gestionar
          equipos y llevar el registro de cada enfrentamiento con precisión
          legendaria.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 pt-4 sm:flex-row">
          {usuario ? (
            <>
              <Link
                to="/torneos"
                className="rounded-xl bg-verdeVictoria px-8 py-3 font-bold text-grafito shadow-lg transition hover:-translate-y-0.5 hover:opacity-95"
              >
                Ir a Mis Torneos
              </Link>
              <Link
                to="/torneos/nuevo"
                className="rounded-xl border-2 border-azulAcero px-8 py-3 font-bold text-azulAcero shadow-lg transition hover:bg-azulAcero hover:text-neutroClaro"
              >
                Crear Torneo
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/registro"
                className="rounded-xl bg-verdeVictoria px-8 py-3 font-bold text-grafito shadow-lg transition hover:-translate-y-0.5 hover:opacity-95"
              >
                Comenzar Ahora
              </Link>
              <Link
                to="/login"
                className="rounded-xl border-2 border-azulAcero px-8 py-3 font-bold text-azulAcero shadow-lg transition hover:bg-azulAcero hover:text-neutroClaro"
              >
                Ya tengo una cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
