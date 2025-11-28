import { Router } from 'express';
import { updateOrderStatus, updatePrepTime } from '../controllers/kitchenDashboard.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.patch('/orders/:id/status', authenticateJWT, updateOrderStatus);
router.patch('/orders/:id/preptime', authenticateJWT, updatePrepTime);

export default router;
