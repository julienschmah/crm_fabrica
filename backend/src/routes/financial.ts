import { Router } from 'express';
import { getReceivables, receivePayment, getCommissions } from '../controllers/financial.js';
import { authMiddleware, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/receivables', requirePermission('financial.view'), getReceivables);
router.post('/receivables/:id/pay', requirePermission('financial.update'), receivePayment);
router.get('/commissions', requirePermission('financial.view'), getCommissions);

export default router;
