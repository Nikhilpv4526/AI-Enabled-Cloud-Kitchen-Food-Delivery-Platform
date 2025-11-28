import { Router } from 'express';
import {
    createOrder,
    getOrderById,
    getMyOrders,
    getKitchenOrders,
    updateOrderStatus
} from '../controllers/order.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// All order routes require authentication
router.use(authenticateJWT);

// Customer routes
router.post('/orders', createOrder);
router.get('/orders/my-orders', getMyOrders);
router.get('/orders/:id', getOrderById);

// Kitchen routes
router.get('/orders/kitchen-orders', getKitchenOrders);

// Update order status (kitchen or admin)
router.patch('/orders/:id/status', updateOrderStatus);

export default router;
