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
import { GestionTorneoPage } from "@features/torneos/views/GestionTorneoPage";
import { FixturePage } from "@features/publico";
import { NoEncontradoView } from "@components/NotFound";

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

            {/* Rutas Públicas de Torneo */}
            <Route path="/torneos/:id/ver" element={<FixturePage />} />

            {/* Rutas Protegidas */}
            <Route element={<ProtectedRoute />}>
              <Route path="/torneos" element={<MisTorneosView />} />
              <Route path="/torneos/nuevo" element={<CrearTorneoView />} />
              <Route
                path="/torneos/:id/editar"
                element={<EditarTorneoView />}
              />
              <Route
                path="/torneos/:id/gestion"
                element={<GestionTorneoPage />}
              />
            </Route>
            <Route path="*" element={<NoEncontradoView />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
