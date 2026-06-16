import { Router } from 'express';
import { getProducts, getProductById, createProduct, updateProduct, getRecipe, updateRecipe } from '../controllers/products.js';
import { authMiddleware, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', requirePermission('products.create'), createProduct);
router.put('/:id', requirePermission('products.update'), updateProduct);
router.get('/:id/recipe', getRecipe);
router.post('/:id/recipe', requirePermission('products.update'), updateRecipe);

export default router;
