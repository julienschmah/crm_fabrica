import { Router } from 'express';
import {
  getCustomers, getCustomerById, createCustomer, updateCustomer, addInteraction,
  getLeads, createLead, updateLead, convertLead
} from '../controllers/customers.js';
import { authMiddleware, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(authMiddleware);

// Clientes
router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.post('/', requirePermission('customers.create'), createCustomer);
router.put('/:id', requirePermission('customers.update'), updateCustomer);
router.post('/:id/interactions', requirePermission('customers.update'), addInteraction);

// Leads
router.get('/leads/funnel', getLeads);
router.post('/leads', requirePermission('leads.create'), createLead);
router.put('/leads/:id', requirePermission('leads.update'), updateLead);
router.post('/leads/:id/convert', requirePermission('leads.update'), convertLead);

export default router;
