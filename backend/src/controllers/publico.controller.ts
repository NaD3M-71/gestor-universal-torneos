import type { Request, Response } from 'express';
import { obtenerVistaPublica } from '@services/publico.service';

/**
 * GET /api/publico/torneos/:torneoId
 * Vista pública de solo lectura de un torneo, sin sesión. Responde 200 con
 * { torneo, fases }: el torneo (con su campeón si ya terminó) y todas sus
 * fases. En liga y grupos cada fase trae `posiciones` y `enfrentamientos`; en
 * eliminación trae `bracket`; en una fase pendiente esos tres son null.
 * Responde 404 si el torneo no existe, está en borrador o fue cancelado.
 */
export const obtener = async (req: Request, res: Response): Promise<void> => {
  const vista = await obtenerVistaPublica(Number(req.params.torneoId));

  res.status(200).json(vista);
};
