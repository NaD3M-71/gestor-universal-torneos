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

/**
 * Construye el objeto `params` para endpoints que aceptan `faseId` opcional.
 * Si no se pasa `faseId`, el backend resuelve qué fase consultar por defecto.
 */
const paramsFase = (faseId?: number): { params?: { faseId: number } } => {
  if (faseId === undefined) {
    return {};
  }
  return { params: { faseId: validarId(faseId, "ID de fase") } };
};

/**
 * Obtiene la tabla de posiciones de una fase de liga o grupos.
 * Desempaqueta `data.tabla` para entregar directamente `TablaPosiciones`.
 */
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

/**
 * Obtiene el cuadro eliminatorio de una fase (simple o ida y vuelta).
 * Desempaqueta `data.bracket` para entregar directamente `BracketTorneo`.
 */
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

/**
 * Consulta si existen empates relevantes en una fase de puntos que deban
 * resolverse manualmente antes de cerrarla.
 */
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

/**
 * Envía el orden manual de desempate para los equipos empatados de la fase.
 */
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

/**
 * Cierra la fase activa. Según el torneo, esto activa la siguiente fase
 * (por ejemplo, pasa de grupos a eliminación) o da por finalizado el torneo.
 */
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
