import { Router } from 'express';
import {
    updateProfile,
    addAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
    addFavorite,
    removeFavorite,
    getFavorites
} from '../controllers/user.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// All user routes require authentication
router.use(authenticateJWT);

// Profile
router.put('/users/profile', updateProfile);

// Addresses
router.post('/users/addresses', addAddress);
router.get('/users/addresses', getAddresses);
router.put('/users/addresses/:id', updateAddress);
router.delete('/users/addresses/:id', deleteAddress);

// Favorites
router.post('/users/favorites', addFavorite);
router.delete('/users/favorites/:dishId', removeFavorite);
router.get('/users/favorites', getFavorites);

export default router;

