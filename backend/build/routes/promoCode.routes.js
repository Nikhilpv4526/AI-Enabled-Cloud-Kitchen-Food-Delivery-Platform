"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const promoCode_controller_1 = require("../controllers/promoCode.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// Customer routes
router.post('/promo-codes/validate', auth_middleware_1.authenticateJWT, promoCode_controller_1.validatePromoCode);
// Admin routes
router.post('/admin/promo-codes', auth_middleware_1.authenticateJWT, promoCode_controller_1.createPromoCode);
router.get('/admin/promo-codes', auth_middleware_1.authenticateJWT, promoCode_controller_1.getAllPromoCodes);
router.put('/admin/promo-codes/:id', auth_middleware_1.authenticateJWT, promoCode_controller_1.updatePromoCode);
router.delete('/admin/promo-codes/:id', auth_middleware_1.authenticateJWT, promoCode_controller_1.deletePromoCode);
exports.default = router;
