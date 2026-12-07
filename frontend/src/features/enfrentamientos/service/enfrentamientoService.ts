import { axiosClient } from "@axios-client";
import type {
  CargarResultadoDTO,
  Enfrentamiento,
  FiltrosEnfrentamientos,
  ListadoEnfrentamientos,
} from "../types/enfrentamiento.types";
import { validarId } from "@utils/validarId";

const basePath = (torneoId: number): string =>
  `/torneos/${validarId(torneoId, "ID de torneo")}/enfrentamientos`;

export const listarEnfrentamientos = async (
  torneoId: number,
  filtros: FiltrosEnfrentamientos = {},
): Promise<ListadoEnfrentamientos> => {
  const params: Record<string, string | number> = {};
  if (filtros.faseId !== undefined) {
    params.faseId = validarId(filtros.faseId, "ID de fase");
  }
  if (filtros.instancia !== undefined && filtros.instancia.trim() !== "") {
    params.instancia = filtros.instancia.trim();
  }

  const { data } = await axiosClient.get<ListadoEnfrentamientos>(
    basePath(torneoId),
    { params },
  );
  return data;
};

export const cargarResultadoEnfrentamiento = async (
  torneoId: number,
  enfrentamientoId: number,
  payload: CargarResultadoDTO,
): Promise<Enfrentamiento> => {
  const idValidado = validarId(enfrentamientoId, "ID de enfrentamiento");
  const { data } = await axiosClient.put<{ enfrentamiento: Enfrentamiento }>(
    `${basePath(torneoId)}/${idValidado}/resultado`,
    payload,
  );
  return data.enfrentamiento;
};
