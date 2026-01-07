"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const kitchen_controller_1 = require("../controllers/kitchen.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// Public routes
router.get('/', kitchen_controller_1.getAllKitchens);
router.get('/:id', kitchen_controller_1.getKitchenById);
// Protected routes
router.post('/register', auth_middleware_1.authenticateJWT, kitchen_controller_1.registerKitchen); // Kitchen registration
router.post('/', auth_middleware_1.authenticateJWT, kitchen_controller_1.createKitchen); // Admin/manual creation
router.put('/:id', auth_middleware_1.authenticateJWT, kitchen_controller_1.updateKitchen);
exports.default = router;
