"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const order_controller_1 = require("../controllers/order.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// All order routes require authentication
router.use(auth_middleware_1.authenticateJWT);
// Customer routes
router.post('/orders', order_controller_1.createOrder);
// Specific routes MUST come before parameterized routes
router.get('/orders/my-orders', order_controller_1.getMyOrders);
router.get('/orders/kitchen-orders', order_controller_1.getKitchenOrders);
router.get('/orders/all-orders', order_controller_1.getAllOrders); // Admin route
// Parameterized routes come last
router.get('/orders/:id', order_controller_1.getOrderById);
// Update order status (kitchen or admin)
router.patch('/orders/:id/status', order_controller_1.updateOrderStatus);
exports.default = router;
