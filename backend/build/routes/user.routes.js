"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// All user routes require authentication
router.use(auth_middleware_1.authenticateJWT);
// Profile
router.put('/users/profile', user_controller_1.updateProfile);
// Addresses
router.post('/users/addresses', user_controller_1.addAddress);
router.get('/users/addresses', user_controller_1.getAddresses);
router.put('/users/addresses/:id', user_controller_1.updateAddress);
router.delete('/users/addresses/:id', user_controller_1.deleteAddress);
// Favorites
router.post('/users/favorites', user_controller_1.addFavorite);
router.delete('/users/favorites/:dishId', user_controller_1.removeFavorite);
router.get('/users/favorites', user_controller_1.getFavorites);
exports.default = router;
