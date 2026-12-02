import { Link } from "react-router-dom";
import { useAuthStore, useLogoutMutation } from "@features/auth";

export function Navbar() {
  const usuario = useAuthStore((state) => state.usuario);
  const { mutate: logout, isPending: isLoggingOut } = useLogoutMutation();

  return (
    <header className="flex items-center justify-between border-b border-azulAcero bg-slate-900 px-6 py-4 shadow-md">
      {/* Logo y Nombre que te llevan al Home */}
      <Link to="/" className="flex cursor-pointer items-center space-x-3">
        <img
          src="/logo-transparente.png"
          alt="Logo Torneos"
          className="h-10 w-10 object-contain"
        />
        <span className="text-xl font-bold tracking-wide text-dorado">
          Gestor Universal
        </span>
      </Link>

      {/* Acciones de Autenticación */}
      <div className="flex items-center space-x-4">
        {usuario ? (
          <div className="flex items-center space-x-4">
            <Link
              to="/torneos"
              className="text-sm font-medium text-gray-300 transition-colors hover:text-dorado"
            >
              Mis Torneos
            </Link>
            <span className="text-sm text-gray-300">
              Hola, <strong className="text-white">{usuario.nombre}</strong>
            </span>
            <button
              type="button"
              onClick={() => logout()}
              disabled={isLoggingOut}
              className="rounded-lg bg-peligro px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoggingOut ? "Saliendo..." : "Cerrar Sesión"}
            </button>
          </div>
        ) : (
          <div className="flex space-x-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-gray-300 transition-colors hover:text-dorado"
            >
              Login
            </Link>
            <Link
              to="/registro"
              className="rounded-lg bg-azulAcero px-4 py-2 text-sm font-semibold text-white shadow transition-opacity hover:opacity-90"
            >
              Registrarse
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
