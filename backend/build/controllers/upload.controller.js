"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImage = uploadImage;
const cloudinary_1 = __importDefault(require("cloudinary"));
cloudinary_1.default.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
async function uploadImage(req, res) {
    // Multer middleware should ensure req.file exists (single image upload)
    try {
        const file = req.file;
        if (!file)
            return res.status(400).json({ message: 'No file uploaded' });
        const result = await cloudinary_1.default.v2.uploader.upload(file.path, {
            folder: 'cloudkitchen',
            resource_type: 'image',
        });
        res.status(201).json({ url: result.secure_url });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to upload image', error: err });
    }
}
