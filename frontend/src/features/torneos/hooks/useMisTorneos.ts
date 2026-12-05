import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTorneosQuery } from "./useTorneoQueries";
import type { Torneo, EstadoTorneo } from "../types/torneo.types";

export type AccionTablaTorneo = "ver" | "configurar" | "administrar";

export const useMisTorneos = () => {
  const navigate = useNavigate();

  // Lectura de torneos cacheada por TanStack Query
  const {
    data: torneos = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTorneosQuery();

  const [pestanaActiva, setPestanaActiva] = useState<EstadoTorneo>("en_curso");
  const [torneoSeleccionado, setTorneoSeleccionado] = useState<Torneo | null>(
    null,
  );
  const [modalAbierto, setModalAbierto] = useState<boolean>(false);

  // Filtramos por pestaña sin mutar la caché original
  const torneosFiltrados = useMemo(
    () => torneos.filter((t) => t.estado === pestanaActiva),
    [torneos, pestanaActiva],
  );

  // Navega o abre el modal según el estado y la acción elegida en la tabla
  const handleAccionTorneo = (torneo: Torneo, accion?: AccionTablaTorneo) => {
    if (accion === "ver") {
      setTorneoSeleccionado(torneo);
      setModalAbierto(true);
      return;
    }

    if (torneo.estado === "borrador") {
      navigate(`/torneos/${torneo.id}/editar`);
    } else if (torneo.estado === "en_curso") {
      navigate(`/torneos/${torneo.id}/gestion`);
    } else {
      setTorneoSeleccionado(torneo);
      setModalAbierto(true);
    }
  };

  const handleCrearTorneo = () => {
    navigate("/torneos/nuevo");
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setTorneoSeleccionado(null);
  };

  return {
    torneosFiltrados,
    isLoading,
    isError,
    error,
    refetch,
    pestanaActiva,
    setPestanaActiva,
    modalAbierto,
    cerrarModal,
    torneoSeleccionado,
    handleAccionTorneo,
    handleCrearTorneo,
  };
};
