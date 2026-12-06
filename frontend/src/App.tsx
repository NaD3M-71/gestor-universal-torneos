import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@api/queryClient";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useCurrentUserQuery, LoginView, RegisterView } from "@features/auth";
import { HomeView } from "@features/home";
import { MainLayout } from "@components/Layout";
import { ProtectedRoute } from "@components/ProtectedRoute";
import {
  CrearTorneoView,
  MisTorneosView,
  EditarTorneoView,
} from "@features/torneos";
import { GestionTorneoPlaceholder } from "@features/torneos/views/GestionTorneoPlaceholder";

function SessionInitializer() {
  useCurrentUserQuery();
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SessionInitializer />
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomeView />} />
            <Route path="/login" element={<LoginView />} />
            <Route path="/registro" element={<RegisterView />} />

            {/* Rutas Protegidas */}
            <Route element={<ProtectedRoute />}>
              <Route path="/torneos" element={<MisTorneosView />} />
              <Route path="/torneos/nuevo" element={<CrearTorneoView />} />
              <Route
                path="/torneos/:id/editar"
                element={<EditarTorneoView />}
              />
            </Route>
            <Route
              path="/torneos/:id/gestion"
              element={<GestionTorneoPlaceholder />}
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
