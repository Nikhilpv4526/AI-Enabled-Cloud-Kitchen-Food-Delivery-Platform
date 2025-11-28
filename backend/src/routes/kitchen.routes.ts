import { Router } from 'express';
import {
    getAllKitchens,
    getKitchenById,
    createKitchen,
    updateKitchen,
    registerKitchen
} from '../controllers/kitchen.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.get('/', getAllKitchens);
router.get('/:id', getKitchenById);

// Protected routes
router.post('/register', authenticateJWT, registerKitchen); // Kitchen registration
router.post('/', authenticateJWT, createKitchen); // Admin/manual creation
router.put('/:id', authenticateJWT, updateKitchen);

export default router;

