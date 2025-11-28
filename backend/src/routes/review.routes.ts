import { Router } from 'express';
import { createReview, getDishReviews, getKitchenReviews } from '../controllers/review.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.post('/reviews', authenticateJWT, createReview);
router.get('/reviews/dish/:dishId', getDishReviews);
router.get('/reviews/kitchen/:kitchenId', getKitchenReviews);

export default router;

