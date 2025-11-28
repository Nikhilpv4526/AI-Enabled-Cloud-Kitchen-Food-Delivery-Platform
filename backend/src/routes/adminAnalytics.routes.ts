import { Router } from 'express';
import { getAdminAnalytics } from '../controllers/adminAnalytics.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.get('/analytics/admin', authenticateJWT, getAdminAnalytics);

export default router;
