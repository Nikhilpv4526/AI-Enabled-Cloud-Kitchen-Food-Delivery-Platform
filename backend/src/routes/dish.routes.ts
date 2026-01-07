import { Router } from 'express';
import {
  getAllDishes,
  getDishesByKitchen,
  getDishById,
  createDish,
  updateDish,
  deleteDish,
  toggleDishAvailability
} from '../controllers/dish.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.get('/dishes', getAllDishes); // Public - get all dishes
router.get('/kitchens/:kitchenId/dishes', getDishesByKitchen);
router.get('/dishes/:id', getDishById);
router.post('/dishes', authenticateJWT, createDish);
router.put('/dishes/:id', authenticateJWT, updateDish);
router.delete('/dishes/:id', authenticateJWT, deleteDish);
router.patch('/dishes/:id/availability', authenticateJWT, toggleDishAvailability);

export default router;

