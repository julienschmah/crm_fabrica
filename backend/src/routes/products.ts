import { Router } from 'express';
import { getProducts, getProductById, createProduct, updateProduct } from '../controllers/products.js';
import { authMiddleware, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', requirePermission('products.create'), createProduct);
router.put('/:id', requirePermission('products.update'), updateProduct);

export default router;
