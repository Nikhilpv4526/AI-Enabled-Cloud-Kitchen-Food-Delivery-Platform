import { Router } from 'express';
import { addAddress, getAddresses, deleteAddress } from '../controllers/address.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.post('/users/addresses', authenticateJWT, addAddress);
router.get('/users/addresses', authenticateJWT, getAddresses);
router.delete('/users/addresses/:id', authenticateJWT, deleteAddress);

export default router;
