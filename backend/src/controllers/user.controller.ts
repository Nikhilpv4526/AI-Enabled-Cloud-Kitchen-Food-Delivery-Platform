import { Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';
import bcrypt from 'bcryptjs';

const UpdateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  avatar: z.string().url().optional()
});

const AddressSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  street: z.string().min(1, 'Street is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zipCode: z.string().min(1, 'ZIP code is required'),
  country: z.string().optional(),
  isDefault: z.boolean().optional()
}).transform((data) => ({
  ...data,
  country: data.country || 'USA',
  isDefault: data.isDefault || false
}));

/**
 * Update user profile
 */
export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.userId;
    const validatedData = UpdateProfileSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: userId },
      data: validatedData
    });

    // Don't return password
    const { password, ...userWithoutPassword } = user;

    res.json({
      message: 'Profile updated successfully',
      user: userWithoutPassword
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        message: 'Validation error',
        errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
      });
    }
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Could not update profile', error: err });
  }
}

/**
 * Add delivery address
 */
export async function addAddress(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.userId;

    // Log the received data for debugging
    console.log('Received address data:', req.body);

    // Validate the input data (without userId)
    const validatedData = AddressSchema.parse(req.body);

    console.log('Validated address data:', validatedData);

    // If this is set as default, unset other defaults
    if (validatedData.isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false }
      });
    }

    // Create address with userId from auth context
    const address = await prisma.address.create({
      data: {
        label: validatedData.label,
        street: validatedData.street,
        city: validatedData.city,
        state: validatedData.state,
        zipCode: validatedData.zipCode,
        country: validatedData.country,
        isDefault: validatedData.isDefault,
        userId
      }
    });

    res.status(201).json({
      message: 'Address added successfully',
      address
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      console.error('Validation error details:', err.errors);
      return res.status(400).json({
        message: 'Validation error',
        errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
      });
    }
    console.error('Add address error:', err);
    res.status(500).json({ message: 'Could not add address', error: err });
  }
}

/**
 * Get user addresses
 */
export async function getAddresses(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.userId;

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' }
    });

    res.json({
      count: addresses.length,
      addresses
    });
  } catch (err) {
    console.error('Get addresses error:', err);
    res.status(500).json({ message: 'Could not fetch addresses', error: err });
  }
}

/**
 * Update address
 */
export async function updateAddress(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const { id } = req.params;
    const userId = req.user.userId;

    // Create a partial version of the schema for updates
    const UpdateAddressSchema = z.object({
      label: z.string().min(1, 'Label is required').optional(),
      street: z.string().min(1, 'Street is required').optional(),
      city: z.string().min(1, 'City is required').optional(),
      state: z.string().min(1, 'State is required').optional(),
      zipCode: z.string().min(1, 'ZIP code is required').optional(),
      country: z.string().optional(),
      isDefault: z.boolean().optional()
    });

    const validatedData = UpdateAddressSchema.parse(req.body);

    // Verify ownership
    const existingAddress = await prisma.address.findUnique({
      where: { id }
    });

    if (!existingAddress || existingAddress.userId !== userId) {
      return res.status(404).json({ message: 'Address not found' });
    }

    // If setting as default, unset others
    if (validatedData.isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false }
      });
    }

    const address = await prisma.address.update({
      where: { id },
      data: validatedData
    });

    res.json({
      message: 'Address updated successfully',
      address
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        message: 'Validation error',
        errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
      });
    }
    console.error('Update address error:', err);
    res.status(500).json({ message: 'Could not update address', error: err });
  }
}

/**
 * Delete address
 */
export async function deleteAddress(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const { id } = req.params;
    const userId = req.user.userId;

    // Verify ownership
    const address = await prisma.address.findUnique({
      where: { id }
    });

    if (!address || address.userId !== userId) {
      return res.status(404).json({ message: 'Address not found' });
    }

    await prisma.address.delete({ where: { id } });

    res.json({ message: 'Address deleted successfully' });
  } catch (err) {
    console.error('Delete address error:', err);
    res.status(500).json({ message: 'Could not delete address', error: err });
  }
}

/**
 * Add dish to favorites
 */
export async function addFavorite(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.userId;
    const { dishId } = req.body;

    if (!dishId) {
      return res.status(400).json({ message: 'dishId is required' });
    }

    // Check if dish exists
    const dish = await prisma.dish.findUnique({
      where: { id: dishId }
    });

    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }

    // Check if already favorited
    const existing = await prisma.favorite.findFirst({
      where: { userId, dishId }
    });

    if (existing) {
      return res.status(409).json({ message: 'Dish already in favorites' });
    }

    const favorite = await prisma.favorite.create({
      data: { userId, dishId }
    });

    res.status(201).json({
      message: 'Added to favorites',
      favorite
    });
  } catch (err) {
    console.error('Add favorite error:', err);
    res.status(500).json({ message: 'Could not add to favorites', error: err });
  }
}

/**
 * Remove dish from favorites
 */
export async function removeFavorite(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.userId;
    const { dishId } = req.params;

    const favorite = await prisma.favorite.findFirst({
      where: { userId, dishId }
    });

    if (!favorite) {
      return res.status(404).json({ message: 'Favorite not found' });
    }

    await prisma.favorite.delete({
      where: { id: favorite.id }
    });

    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    console.error('Remove favorite error:', err);
    res.status(500).json({ message: 'Could not remove from favorites', error: err });
  }
}

/**
 * Get user favorites
 */
export async function getFavorites(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.userId;

    const favorites = await prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    // Fetch dish details
    const favoritesWithDish = await Promise.all(
      favorites.map(async (fav) => {
        const dish = await prisma.dish.findUnique({
          where: { id: fav.dishId }
        });
        return { ...fav, dish };
      })
    );

    res.json({
      count: favoritesWithDish.length,
      favorites: favoritesWithDish
    });
  } catch (err) {
    console.error('Get favorites error:', err);
    res.status(500).json({ message: 'Could not fetch favorites', error: err });
  }
}
