"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminKitchen_controller_1 = require("../controllers/adminKitchen.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// All admin kitchen routes require authentication + admin role
router.use(auth_middleware_1.authenticateJWT);
router.use(auth_middleware_1.requireAdmin);
// Admin kitchen management routes
router.get('/kitchens/pending', adminKitchen_controller_1.getPendingKitchens);
router.get('/kitchens', adminKitchen_controller_1.getAllKitchensAdmin);
router.patch('/kitchens/:id/approve', adminKitchen_controller_1.approveKitchen);
router.patch('/kitchens/:id/reject', adminKitchen_controller_1.rejectKitchen);
// Admin user management routes (placeholder - to be implemented)
router.get('/users', async (req, res) => {
    // TODO: Implement getAllUsers controller
    res.json({ users: [], message: 'User management coming soon' });
});
router.get('/users/:id', async (req, res) => {
    // TODO: Implement getUserById controller
    res.json({ user: null, message: 'User details coming soon' });
});
exports.default = router;
