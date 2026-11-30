import type { Request, Response } from 'express';
import { cerrarFase, resolverDesempate } from '@services/fase.service';
import { obtenerEmpates } from '@services/posicion.service';
import { AppError } from '../middlewares/errors/AppError';

/** Id del organizador que carga el middleware autenticar (401 si falta). */
const usuarioIdDe = (req: Request): number => {
  if (req.usuarioId === undefined) {
    throw new AppError('Necesitás iniciar sesión.', 401);
  }
  return req.usuarioId;
};

/**
 * PATCH /api/torneos/:torneoId/fases/:faseId/cerrar
 * Cierra una fase (sin cuerpo): sus resultados quedan bloqueados. Solo se puede
 * con todos los partidos jugados y sin empates relevantes. Responde 200 con
 * { fase, faseSiguiente, torneo }: la fase ya cerrada; si el formato sigue con
 * otra (liguilla o grupos: la eliminatoria), esa fase ya activa y con su cuadro
 * armado (null si no hay); y, si era la última fase, el torneo ya finalizado
 * con su campeón (`estado`, `campeonId` y `campeon`), o null si todavía quedan
 * fases.
 */
export const cerrar = async (req: Request, res: Response): Promise<void> => {
  const resultado = await cerrarFase(
    Number(req.params.torneoId),
    Number(req.params.faseId),
    usuarioIdDe(req)
  );

  res.status(200).json(resultado);
};

/**
 * GET /api/torneos/:torneoId/fases/:faseId/empates
 * Empates en puntos relevantes de una fase de liga o grupos (los que impiden
 * cerrarla), con lo necesario para compararlos: la fila de cada empatado y los
 * partidos que jugaron entre sí. Responde 200 con { faseId, lineaDeCorte,
 * empates }; empates vacío significa que la fase se puede cerrar por este lado.
 */
export const empates = async (req: Request, res: Response): Promise<void> => {
  const resultado = await obtenerEmpates(
    Number(req.params.torneoId),
    usuarioIdDe(req),
    Number(req.params.faseId)
  );

  res.status(200).json(resultado);
};

/**
 * PUT /api/torneos/:torneoId/fases/:faseId/desempate
 * Cuerpo: { orden: number[], comentario?: string | null }. `orden` son los
 * ids de los equipos de un empate pendiente, del mejor al peor: el sistema les
 * asigna ventajas decrecientes. `comentario` reemplaza el de la fase (null lo
 * borra; si no viene, queda el anterior). Responde 200 con { fase, empates }:
 * los empates que siguen pendientes.
 */
export const desempatar = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { orden, comentario } = req.body as {
    orden: number[];
    comentario?: string | null;
  };
  const resultado = await resolverDesempate(
    Number(req.params.torneoId),
    Number(req.params.faseId),
    usuarioIdDe(req),
    orden,
    comentario
  );

  res.status(200).json(resultado);
};
