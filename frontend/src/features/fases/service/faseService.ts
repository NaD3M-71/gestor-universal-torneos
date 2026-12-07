import { axiosClient } from "@axios-client";
import type {
  BracketTorneo,
  EmpatesDeFase,
  FaseCerradaRespuesta,
  ResolverDesempateDTO,
  ResultadoDesempate,
  TablaPosiciones,
} from "../types/fase.types";
import { validarId } from "@utils/validarId";

const paramsFase = (faseId?: number): { params?: { faseId: number } } => {
  if (faseId === undefined) {
    return {};
  }
  return { params: { faseId: validarId(faseId, "ID de fase") } };
};

export const obtenerPosicionesFase = async (
  torneoId: number,
  faseId?: number,
): Promise<TablaPosiciones> => {
  const torneoValidado = validarId(torneoId, "ID de torneo");
  const { data } = await axiosClient.get<{ tabla: TablaPosiciones }>(
    `/torneos/${torneoValidado}/posiciones`,
    paramsFase(faseId),
  );
  return data.tabla;
};

export const obtenerBracketFase = async (
  torneoId: number,
  faseId?: number,
): Promise<BracketTorneo> => {
  const torneoValidado = validarId(torneoId, "ID de torneo");
  const { data } = await axiosClient.get<{ bracket: BracketTorneo }>(
    `/torneos/${torneoValidado}/bracket`,
    paramsFase(faseId),
  );
  return data.bracket;
};

export const obtenerEmpatesFase = async (
  torneoId: number,
  faseId: number,
): Promise<EmpatesDeFase> => {
  const torneoValidado = validarId(torneoId, "ID de torneo");
  const faseValidada = validarId(faseId, "ID de fase");
  const { data } = await axiosClient.get<EmpatesDeFase>(
    `/torneos/${torneoValidado}/fases/${faseValidada}/empates`,
  );
  return data;
};

export const resolverDesempateFase = async (
  torneoId: number,
  faseId: number,
  payload: ResolverDesempateDTO,
): Promise<ResultadoDesempate> => {
  const torneoValidado = validarId(torneoId, "ID de torneo");
  const faseValidada = validarId(faseId, "ID de fase");
  const { data } = await axiosClient.put<ResultadoDesempate>(
    `/torneos/${torneoValidado}/fases/${faseValidada}/desempate`,
    payload,
  );
  return data;
};

export const cerrarFaseTorneo = async (
  torneoId: number,
  faseId: number,
): Promise<FaseCerradaRespuesta> => {
  const torneoValidado = validarId(torneoId, "ID de torneo");
  const faseValidada = validarId(faseId, "ID de fase");
  const { data } = await axiosClient.patch<FaseCerradaRespuesta>(
    `/torneos/${torneoValidado}/fases/${faseValidada}/cerrar`,
  );
  return data;
};
