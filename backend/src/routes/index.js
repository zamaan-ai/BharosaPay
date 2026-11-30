import { Router } from 'express';
import { getApiInfo } from '../controllers/index.controller.js';
import authRoutes from './auth.routes.js';
import exampleRoutes from './example.routes.js';
import healthRoutes from './health.routes.js';
import orderRoutes from './order.routes.js';

const router = Router();

router.get('/', getApiInfo);
router.use('/health', healthRoutes);
router.use('/v1/example', exampleRoutes);
router.use('/v1/auth', authRoutes);
router.use('/v1/orders', orderRoutes);

export default router;