import { Router } from 'express';
import {
    validatePromoCode,
    createPromoCode,
    getAllPromoCodes,
    updatePromoCode,
    deletePromoCode
} from '../controllers/promoCode.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// Customer routes
router.post('/promo-codes/validate', authenticateJWT, validatePromoCode);

// Admin routes
router.post('/admin/promo-codes', authenticateJWT, createPromoCode);
router.get('/admin/promo-codes', authenticateJWT, getAllPromoCodes);
router.put('/admin/promo-codes/:id', authenticateJWT, updatePromoCode);
router.delete('/admin/promo-codes/:id', authenticateJWT, deletePromoCode);

export default router;
