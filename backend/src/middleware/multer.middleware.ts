import multer from 'multer';

const storage = multer.diskStorage({});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req: any, file: any, cb: any) => {
    if (!file.mimetype.startsWith('image/')) {
      // Only image files allowed
      return cb(null as any, false);
    }
    cb(null, true);
  }
});
