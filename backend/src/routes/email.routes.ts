import { Router } from 'express';
import { sendMail } from '../controllers/email.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.post('/email/send', authenticateJWT, sendMail);

export default router;
