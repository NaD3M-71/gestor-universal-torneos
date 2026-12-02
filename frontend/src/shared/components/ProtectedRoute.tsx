import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@features/auth";

export function ProtectedRoute() {
  const usuario = useAuthStore((state) => state.usuario);
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  if (!sessionChecked) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-grafito">
        Verificando sesión...
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
