import { Router } from 'express';
import {
  getProductionOrders, createProductionOrder, updateProductionStatus,
  getProductionBatches, createProductionBatch
} from '../controllers/production.js';
import { authMiddleware, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/orders', getProductionOrders);
router.post('/orders', requirePermission('production.create'), createProductionOrder);
router.put('/orders/:id/status', requirePermission('production.update'), updateProductionStatus);

router.get('/batches', getProductionBatches);
router.post('/batches', requirePermission('production.update'), createProductionBatch);

export default router;
