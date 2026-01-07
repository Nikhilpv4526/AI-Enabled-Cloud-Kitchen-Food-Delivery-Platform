"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const kitchenDashboard_controller_1 = require("../controllers/kitchenDashboard.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.patch('/orders/:id/status', auth_middleware_1.authenticateJWT, kitchenDashboard_controller_1.updateOrderStatus);
router.patch('/orders/:id/preptime', auth_middleware_1.authenticateJWT, kitchenDashboard_controller_1.updatePrepTime);
exports.default = router;
