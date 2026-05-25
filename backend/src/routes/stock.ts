import { Router } from 'express';
import { getStockItems, createStockItem, addStockMovement, getStockMovements } from '../controllers/stock.js';
import { authMiddleware, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getStockItems);
router.post('/', requirePermission('stock.adjust'), createStockItem);
router.post('/movement', requirePermission('stock.adjust'), addStockMovement);
router.get('/movements', getStockMovements);

export default router;
