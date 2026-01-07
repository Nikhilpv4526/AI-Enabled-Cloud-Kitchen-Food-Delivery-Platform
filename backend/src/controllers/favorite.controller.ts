import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';

const FavoriteSchema = z.object({
  dishId: z.string(),
});

// Add to favorites
export async function addFavorite(req: Request, res: Response) {
  try {
    const userId = (req as any).user.userId;
    const { dishId } = FavoriteSchema.parse(req.body);

    // Check if dish exists
    const dish = await prisma.dish.findUnique({
      where: { id: dishId }
    });

    if (!dish) {
      return res.status(404).json({ error: 'Dish not found' });
    }

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findFirst({
      where: { userId, dishId }
    });

    if (existingFavorite) {
      return res.status(400).json({ error: 'Dish already in favorites' });
    }

    // Add to favorites
    const favorite = await prisma.favorite.create({
      data: { userId, dishId }
    });

    res.status(201).json({
      message: 'Added to favorites',
      favorite
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Could not add favorite', error: err });
  }
}

// Remove from favorites
export async function removeFavorite(req: Request, res: Response) {
  try {
    const userId = (req as any).user.userId;
    const { dishId } = req.params;

    if (!dishId) {
      return res.status(400).json({ message: 'Dish ID is required' });
    }

    // Find and delete favorite
    const favorite = await prisma.favorite.findFirst({
      where: { userId, dishId }
    });

    if (!favorite) {
      return res.status(404).json({ error: 'Favorite not found' });
    }

    await prisma.favorite.delete({
      where: { id: favorite.id }
    });

    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    res.status(500).json({ message: 'Could not remove favorite', error: err });
  }
}

// Get user's favorites with dish and kitchen details
export async function getFavorites(req: Request, res: Response) {
  try {
    const userId = (req as any).user.userId;

    const favorites = await prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    // Get dish details for each favorite
    const dishIds = favorites.map(f => f.dishId);
    const dishes = await prisma.dish.findMany({
      where: { id: { in: dishIds } }
    });

    // Get kitchen details for each dish
    const kitchenIds = [...new Set(dishes.map(d => d.kitchenId))];
    const kitchens = await prisma.kitchen.findMany({
      where: { id: { in: kitchenIds } }
    });

    // Map dishes with kitchen info
    const dishesWithKitchen = dishes.map(dish => ({
      ...dish,
      kitchen: kitchens.find(k => k.id === dish.kitchenId)
    }));

    res.json({
      favorites: dishesWithKitchen,
      count: dishesWithKitchen.length
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch favorites', error: err });
  }
}

// Check if dish is favorited
export async function checkFavorite(req: Request, res: Response) {
  try {
    const userId = (req as any).user.userId;
    const { dishId } = req.params;

    const favorite = await prisma.favorite.findFirst({
      where: { userId, dishId }
    });

    res.json({ isFavorite: !!favorite });
  } catch (err) {
    res.status(500).json({ message: 'Could not check favorite', error: err });
  }
}
