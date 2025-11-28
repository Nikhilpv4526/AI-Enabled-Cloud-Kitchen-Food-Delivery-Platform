import { Router } from 'express';
import { addFavorite, removeFavorite, getFavorites } from '../controllers/favorite.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.post('/users/favorites', authenticateJWT, addFavorite);
router.delete('/users/favorites/:dishId', authenticateJWT, removeFavorite);
router.get('/users/favorites', authenticateJWT, getFavorites);

export default router;
