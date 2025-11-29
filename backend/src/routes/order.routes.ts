import { Router } from 'express';
import {
    createOrder,
    getOrderById,
    getMyOrders,
    getKitchenOrders,
    getAllOrders,
    updateOrderStatus
} from '../controllers/order.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// All order routes require authentication
router.use(authenticateJWT);

// Customer routes
router.post('/orders', createOrder);

// Specific routes MUST come before parameterized routes
router.get('/orders/my-orders', getMyOrders);
router.get('/orders/kitchen-orders', getKitchenOrders);
router.get('/orders/all-orders', getAllOrders); // Admin route

// Parameterized routes come last
router.get('/orders/:id', getOrderById);

// Update order status (kitchen or admin)
router.patch('/orders/:id/status', updateOrderStatus);

export default router;
