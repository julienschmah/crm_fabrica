import { Router } from 'express';
import { getDashboardData } from '../controllers/dashboard.js';
import { authMiddleware } from '../middlewares/auth.js';

const router = Router();

router.get('/', authMiddleware, getDashboardData);

export default router;
