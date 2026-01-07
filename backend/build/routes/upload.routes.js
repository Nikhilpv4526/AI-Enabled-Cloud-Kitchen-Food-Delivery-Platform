"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_middleware_1 = require("../middleware/multer.middleware");
const upload_controller_1 = require("../controllers/upload.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.post('/upload/image', auth_middleware_1.authenticateJWT, multer_middleware_1.upload.single('image'), upload_controller_1.uploadImage);
exports.default = router;
