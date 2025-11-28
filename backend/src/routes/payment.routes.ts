import { Router } from 'express';
import { createPaymentIntent } from '../controllers/payment.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.post('/payments/create-intent', authenticateJWT, createPaymentIntent);

export default router;
