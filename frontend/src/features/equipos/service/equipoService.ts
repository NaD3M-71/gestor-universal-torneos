import { axiosClient } from "@axios-client";
import type {
  Equipo,
  CrearEquipoDTO,
  ActualizarEquipoDTO,
  AsignacionGrupoPayload,
} from "../types/equipo.types";
import { validarId } from "@utils/validarId";

export const obtenerEquipos = async (torneoId: number): Promise<Equipo[]> => {
  validarId(torneoId, "ID de torneo");
  const response = await axiosClient.get(`/torneos/${torneoId}/equipos`);
  return response.data.equipos;
};

export const crearEquipo = async (
  torneoId: number,
  datos: CrearEquipoDTO,
): Promise<Equipo> => {
  validarId(torneoId, "ID de torneo");
  const response = await axiosClient.post(
    `/torneos/${torneoId}/equipos`,
    datos,
  );
  return response.data.equipo;
};

export const actualizarEquipo = async (
  torneoId: number,
  equipoId: number,
  datos: ActualizarEquipoDTO,
): Promise<Equipo> => {
  validarId(torneoId, "ID de torneo");
  validarId(equipoId, "ID de equipo");
  const response = await axiosClient.patch(
    `/torneos/${torneoId}/equipos/${equipoId}`,
    datos,
  );
  return response.data.equipo;
};

export const eliminarEquipo = async (
  torneoId: number,
  equipoId: number,
): Promise<void> => {
  validarId(torneoId, "ID de torneo");
  validarId(equipoId, "ID de equipo");
  await axiosClient.delete(`/torneos/${torneoId}/equipos/${equipoId}`);
};

export const asignarGrupos = async (
  torneoId: number,
  asignaciones: AsignacionGrupoPayload[],
) => {
  validarId(torneoId, "ID de torneo");
  const response = await axiosClient.put(`/torneos/${torneoId}/grupos`, {
    asignaciones,
  });
  return response.data.equipos;
};

export const sortearGrupos = async (torneoId: number) => {
  validarId(torneoId, "ID de torneo");
  const response = await axiosClient.post(`/torneos/${torneoId}/grupos/sorteo`);
  return response.data.equipos;
};
