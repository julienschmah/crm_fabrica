import { Router } from 'express';
import { getOrders, getOrderById, createOrder, approveOrder, updateOrderStatus } from '../controllers/orders.js';
import { authMiddleware, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getOrders);
router.get('/:id', getOrderById);
router.post('/', requirePermission('orders.create'), createOrder);
router.post('/:id/approve', requirePermission('orders.approve'), approveOrder);
router.put('/:id/status', requirePermission('orders.update'), updateOrderStatus);

export default router;
