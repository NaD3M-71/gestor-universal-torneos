import { axiosClient } from "@axios-client"; // Tu instancia configurada de axios
import type {
  Torneo,
  CrearTorneoDTO,
  ActualizarTorneoDTO,
  Fase,
} from "../types/torneo.types";
import { validarId } from "@utils/validarId";

export interface RespuestaIniciarTorneo {
  torneo: Torneo;
  fase: Fase;
}

export const obtenerTorneo = async (id: number): Promise<Torneo> => {
  validarId(id, "ID de torneo");
  const response = await axiosClient.get<{ torneo: Torneo }>(`/torneos/${id}`);
  //recepcionar el codigo de respuesta o 200 o 404 y manejarlo (redirigir?)
  return response.data.torneo;
};

export const obtenerTorneos = async (): Promise<Torneo[]> => {
  const response = await axiosClient.get("/torneos");
  return response.data.torneos;
};

export const cancelarTorneo = async (id: number): Promise<Torneo> => {
  validarId(id, "ID de torneo");
  const response = await axiosClient.patch(`/torneos/${id}/cancelar`);
  return response.data.torneo;
};

export const eliminarTorneoBorrador = async (id: number): Promise<void> => {
  validarId(id, "ID de torneo");
  await axiosClient.delete(`/torneos/${id}`);
};

export const crearTorneo = async (datos: CrearTorneoDTO): Promise<Torneo> => {
  const response = await axiosClient.post<{ torneo: Torneo }>(
    "/torneos",
    datos,
  );
  return response.data.torneo;
};

export const actualizarTorneo = async (
  id: number,
  cambios: ActualizarTorneoDTO,
): Promise<Torneo> => {
  validarId(id, "ID de torneo");
  const response = await axiosClient.patch<{ torneo: Torneo }>(
    `/torneos/${id}`,
    cambios,
  );
  return response.data.torneo;
};

export const iniciarTorneo = async (
  id: number,
): Promise<RespuestaIniciarTorneo> => {
  validarId(id, "ID de torneo");
  const response = await axiosClient.patch(`/torneos/${id}/iniciar`);
  return response.data;
};
