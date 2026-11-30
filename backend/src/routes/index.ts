import { Router } from 'express';
import healthRoutes from './health.routes';
import authRoutes from './auth.routes';
import torneoRoutes from './torneo.routes';
import publicoRoutes from './publico.routes';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/torneos', torneoRoutes);
router.use('/publico', publicoRoutes);

export default router;
