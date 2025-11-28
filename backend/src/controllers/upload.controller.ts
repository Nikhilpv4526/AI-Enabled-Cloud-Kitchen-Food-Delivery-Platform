import { Request, Response } from 'express';
import cloudinary from 'cloudinary';

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImage(req: Request, res: Response) {
  // Multer middleware should ensure req.file exists (single image upload)
  try {
    const file = (req as any).file;
    if (!file) return res.status(400).json({ message: 'No file uploaded' });
    const result = await cloudinary.v2.uploader.upload(file.path, {
      folder: 'cloudkitchen',
      resource_type: 'image',
    });
    res.status(201).json({ url: result.secure_url });
  } catch (err) {
    res.status(500).json({ message: 'Failed to upload image', error: err });
  }
}
