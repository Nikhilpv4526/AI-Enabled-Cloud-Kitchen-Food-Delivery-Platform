"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminAnalytics_controller_1 = require("../controllers/adminAnalytics.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.get('/analytics/admin', auth_middleware_1.authenticateJWT, adminAnalytics_controller_1.getAdminAnalytics);
exports.default = router;
