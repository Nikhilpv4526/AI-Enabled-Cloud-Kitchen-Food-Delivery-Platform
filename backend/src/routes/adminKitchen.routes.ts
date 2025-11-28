import { Router } from 'express';
import {
    getPendingKitchens,
    getAllKitchensAdmin,
    approveKitchen,
    rejectKitchen
} from '../controllers/adminKitchen.controller';
import { authenticateJWT, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// All admin kitchen routes require authentication + admin role
router.use(authenticateJWT);
router.use(requireAdmin);

// Admin kitchen management routes
router.get('/kitchens/pending', getPendingKitchens);
router.get('/kitchens', getAllKitchensAdmin);
router.patch('/kitchens/:id/approve', approveKitchen);
router.patch('/kitchens/:id/reject', rejectKitchen);

export default router;
