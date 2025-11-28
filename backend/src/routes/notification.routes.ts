import { Router } from 'express';
import { getNotifications, markAsRead, createNotification } from '../controllers/notification.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.get('/notifications', authenticateJWT, getNotifications);
router.patch('/notifications/:id/read', authenticateJWT, markAsRead);
router.post('/notifications', authenticateJWT, createNotification);

export default router;
