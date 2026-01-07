"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllKitchens = getAllKitchens;
exports.getKitchenById = getKitchenById;
exports.registerKitchen = registerKitchen;
exports.createKitchen = createKitchen;
exports.updateKitchen = updateKitchen;
const database_1 = require("../config/database");
const zod_1 = require("zod");
const CreateKitchenSchema = zod_1.z.object({
    ownerId: zod_1.z.string(),
    name: zod_1.z.string().min(2),
    description: zod_1.z.string(),
    cuisine: zod_1.z.string(),
    image: zod_1.z.string().url(),
    coverImage: zod_1.z.string().url().optional(),
    deliveryTime: zod_1.z.string(),
    minimumOrder: zod_1.z.number(),
    address: zod_1.z.string(),
    phone: zod_1.z.string(),
    email: zod_1.z.string().email(),
    businessLicense: zod_1.z.string(),
    fssaiNumber: zod_1.z.string().optional(),
});
// Schema for kitchen registration (no ownerId needed - comes from JWT)
const RegisterKitchenSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Kitchen name must be at least 2 characters'),
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters'),
    cuisine: zod_1.z.string().min(2, 'Cuisine type is required'),
    image: zod_1.z.string().url('Valid image URL is required'),
    coverImage: zod_1.z.string().url('Valid cover image URL is required').optional(),
    deliveryTime: zod_1.z.string().min(1, 'Delivery time is required'),
    minimumOrder: zod_1.z.number().min(0, 'Minimum order must be positive'),
    address: zod_1.z.string().min(5, 'Full address is required'),
    phone: zod_1.z.string().min(10, 'Valid phone number is required'),
    email: zod_1.z.string().email('Valid email is required'),
    businessLicense: zod_1.z.string().min(5, 'Business license number is required'),
    fssaiNumber: zod_1.z.string().optional(),
});
async function getAllKitchens(req, res) {
    try {
        const { cuisine, search } = req.query;
        const filter = { isApproved: true, isActive: true }; // Only show approved and active kitchens
        if (cuisine)
            filter.cuisine = cuisine;
        if (search)
            filter.name = { contains: String(search), mode: 'insensitive' };
        const kitchens = await database_1.prisma.kitchen.findMany({ where: filter });
        res.json({ kitchens, count: kitchens.length });
    }
    catch (err) {
        console.error('Get kitchens error:', err);
        res.status(500).json({ message: 'Could not fetch kitchens', error: err });
    }
}
async function getKitchenById(req, res) {
    try {
        const { id } = req.params;
        const kitchen = await database_1.prisma.kitchen.findUnique({ where: { id } });
        if (!kitchen)
            return res.status(404).json({ message: 'Kitchen not found' });
        res.json(kitchen);
    }
    catch (err) {
        res.status(500).json({ message: 'Could not fetch kitchen', error: err });
    }
}
/**
 * Register a new kitchen (for authenticated users)
 * Sets isApproved to false by default - requires admin approval
 */
async function registerKitchen(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const userId = req.user.userId;
        // Check if user already has a kitchen
        const existingKitchen = await database_1.prisma.kitchen.findUnique({
            where: { ownerId: userId }
        });
        if (existingKitchen) {
            return res.status(409).json({
                message: 'You already have a registered kitchen',
                kitchen: existingKitchen
            });
        }
        // Validate input
        const validatedData = RegisterKitchenSchema.parse(req.body);
        // Create kitchen with isApproved: false
        const kitchen = await database_1.prisma.kitchen.create({
            data: {
                ...validatedData,
                ownerId: userId,
                isApproved: false, // Requires admin approval
                isActive: true,
                rating: 0,
                reviewCount: 0
            }
        });
        // Update user role to KITCHEN
        await database_1.prisma.user.update({
            where: { id: userId },
            data: {
                role: 'KITCHEN',
                kitchenId: kitchen.id
            }
        });
        res.status(201).json({
            message: 'Kitchen registered successfully! Your kitchen is under review and will be approved by our admin team soon.',
            kitchen,
            status: 'pending_approval'
        });
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                message: 'Validation error',
                errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
            });
        }
        console.error('Kitchen registration error:', err);
        res.status(500).json({ message: 'Could not register kitchen', error: err });
    }
}
async function createKitchen(req, res) {
    try {
        const data = CreateKitchenSchema.parse(req.body);
        const kitchen = await database_1.prisma.kitchen.create({ data });
        res.status(201).json(kitchen);
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Could not create kitchen', error: err });
    }
}
async function updateKitchen(req, res) {
    try {
        const { id } = req.params;
        const data = CreateKitchenSchema.partial().parse(req.body);
        const kitchen = await database_1.prisma.kitchen.update({ where: { id }, data });
        res.json(kitchen);
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Could not update kitchen', error: err });
    }
}
