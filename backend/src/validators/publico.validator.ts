import { param } from 'express-validator';

/** Validación de GET /api/publico/torneos/:torneoId: el id del torneo en la URL. */
export const validarVistaPublica = [
  param('torneoId')
    .isInt({ min: 1 })
    .withMessage('El id del torneo no es válido.'),
];
