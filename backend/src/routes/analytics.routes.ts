import { Router } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware';
import { getKitchenAnalytics } from '../controllers/analytics.controller';

const router = Router();

// Kitchen analytics (requires kitchen owner authentication)
router.get('/kitchen', authenticateJWT, getKitchenAnalytics);

export default router;
