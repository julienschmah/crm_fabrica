import { Router } from 'express';
import { getUsers, createUser, updateUserStatus, getRoles, createRole, updateRole, getPermissions } from '../controllers/admin.js';
import { authMiddleware, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/users', requirePermission('users.view'), getUsers);
router.post('/users', requirePermission('users.create'), createUser);
router.put('/users/:id', requirePermission('users.update'), updateUserStatus);

router.get('/roles', requirePermission('users.view'), getRoles);
router.post('/roles', requirePermission('users.create'), createRole);
router.put('/roles/:id', requirePermission('users.update'), updateRole);

router.get('/permissions', requirePermission('users.view'), getPermissions);

export default router;
