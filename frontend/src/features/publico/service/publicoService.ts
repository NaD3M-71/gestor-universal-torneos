import { axiosClient } from "@axios-client";
import { validarId } from "@utils/validarId";
import type { VistaPublica } from "../types/publico.types";

/**
 * Consulta la vista pública de solo lectura de un torneo sin requerir sesión.
 */
export const obtenerVistaPublicaTorneo = async (
  torneoId: number,
): Promise<VistaPublica> => {
  const idValidado = validarId(torneoId, "ID de torneo");
  const { data } = await axiosClient.get<VistaPublica>(
    `/publico/torneos/${idValidado}`,
  );
  return data;
};
