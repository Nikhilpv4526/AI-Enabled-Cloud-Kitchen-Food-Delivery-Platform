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

// Admin user management routes (placeholder - to be implemented)
router.get('/users', async (req, res) => {
    // TODO: Implement getAllUsers controller
    res.json({ users: [], message: 'User management coming soon' });
});

router.get('/users/:id', async (req, res) => {
    // TODO: Implement getUserById controller
    res.json({ user: null, message: 'User details coming soon' });
});

export default router;
