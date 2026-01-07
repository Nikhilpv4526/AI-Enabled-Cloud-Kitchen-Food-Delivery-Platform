"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dish_controller_1 = require("../controllers/dish.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.get('/dishes', dish_controller_1.getAllDishes); // Public - get all dishes
router.get('/kitchens/:kitchenId/dishes', dish_controller_1.getDishesByKitchen);
router.get('/dishes/:id', dish_controller_1.getDishById);
router.post('/dishes', auth_middleware_1.authenticateJWT, dish_controller_1.createDish);
router.put('/dishes/:id', auth_middleware_1.authenticateJWT, dish_controller_1.updateDish);
router.delete('/dishes/:id', auth_middleware_1.authenticateJWT, dish_controller_1.deleteDish);
router.patch('/dishes/:id/availability', auth_middleware_1.authenticateJWT, dish_controller_1.toggleDishAvailability);
exports.default = router;
