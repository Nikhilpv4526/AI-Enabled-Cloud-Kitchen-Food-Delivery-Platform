import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';

const CreateKitchenSchema = z.object({
  ownerId: z.string(),
  name: z.string().min(2),
  description: z.string(),
  cuisine: z.string(),
  image: z.string().url(),
  coverImage: z.string().url().optional(),
  deliveryTime: z.string(),
  minimumOrder: z.number(),
  address: z.string(),
  phone: z.string(),
  email: z.string().email(),
  businessLicense: z.string(),
  fssaiNumber: z.string().optional(),
});

// Schema for kitchen registration (no ownerId needed - comes from JWT)
const RegisterKitchenSchema = z.object({
  name: z.string().min(2, 'Kitchen name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  cuisine: z.string().min(2, 'Cuisine type is required'),
  image: z.string().url('Valid image URL is required'),
  coverImage: z.string().url('Valid cover image URL is required').optional(),
  deliveryTime: z.string().min(1, 'Delivery time is required'),
  minimumOrder: z.number().min(0, 'Minimum order must be positive'),
  address: z.string().min(5, 'Full address is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  email: z.string().email('Valid email is required'),
  businessLicense: z.string().min(5, 'Business license number is required'),
  fssaiNumber: z.string().optional(),
});

export async function getAllKitchens(req: Request, res: Response) {
  try {
    const { cuisine, search } = req.query;
    const filter: any = { isApproved: true, isActive: true }; // Only show approved and active kitchens
    if (cuisine) filter.cuisine = cuisine;
    if (search) filter.name = { contains: String(search), mode: 'insensitive' };

    const kitchens = await prisma.kitchen.findMany({ where: filter });
    res.json({ kitchens, count: kitchens.length });
  } catch (err) {
    console.error('Get kitchens error:', err);
    res.status(500).json({ message: 'Could not fetch kitchens', error: err });
  }
}

export async function getKitchenById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const kitchen = await prisma.kitchen.findUnique({ where: { id } });
    if (!kitchen) return res.status(404).json({ message: 'Kitchen not found' });
    res.json(kitchen);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch kitchen', error: err });
  }
}

/**
 * Register a new kitchen (for authenticated users)
 * Sets isApproved to false by default - requires admin approval
 */
export async function registerKitchen(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.userId;

    // Check if user already has a kitchen
    const existingKitchen = await prisma.kitchen.findUnique({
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
    const kitchen = await prisma.kitchen.create({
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
    await prisma.user.update({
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
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        message: 'Validation error',
        errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
      });
    }
    console.error('Kitchen registration error:', err);
    res.status(500).json({ message: 'Could not register kitchen', error: err });
  }
}

export async function createKitchen(req: Request, res: Response) {
  try {
    const data = CreateKitchenSchema.parse(req.body);
    const kitchen = await prisma.kitchen.create({ data });
    res.status(201).json(kitchen);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Could not create kitchen', error: err });
  }
}

export async function updateKitchen(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = CreateKitchenSchema.partial().parse(req.body);
    const kitchen = await prisma.kitchen.update({ where: { id }, data });
    res.json(kitchen);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Could not update kitchen', error: err });
  }
}

