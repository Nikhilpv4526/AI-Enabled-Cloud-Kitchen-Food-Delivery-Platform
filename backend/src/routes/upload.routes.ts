import { Router } from 'express';
import { upload } from '../middleware/multer.middleware';
import { uploadImage } from '../controllers/upload.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.post('/upload/image', authenticateJWT, upload.single('image'), uploadImage);

export default router;
