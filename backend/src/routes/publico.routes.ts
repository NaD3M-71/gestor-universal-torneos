import { Router } from 'express';
import { obtener } from '@controllers/publico.controller';
import { handleInputErrors } from '../middlewares/errors/handleInputErrors';
import { validarVistaPublica } from '../validators/publico.validator';

const router: Router = Router();

// Vista pública de un torneo: /api/publico/torneos/:torneoId. A propósito no
// usa autenticar: es de solo lectura y cualquiera con el id puede verla.
router.get(
  '/torneos/:torneoId',
  validarVistaPublica,
  handleInputErrors,
  obtener
);

export default router;
