import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';

const FavoriteSchema = z.object({
  userId: z.string(),
  dishId: z.string(),
});

export async function addFavorite(req: Request, res: Response) {
  try {
    const data = FavoriteSchema.parse(req.body);
    const favorite = await prisma.favorite.create({ data });
    res.status(201).json(favorite);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Could not add favorite', error: err });
  }
}

export async function removeFavorite(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    const { dishId } = req.params;
    if (!userId || !dishId) return res.status(400).json({ message: 'Missing userId or dishId' });
    await prisma.favorite.deleteMany({ where: { userId, dishId } });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ message: 'Could not remove favorite', error: err });
  }
}

export async function getFavorites(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(400).json({ message: 'userId missing' });
    const favorites = await prisma.favorite.findMany({ where: { userId } });
    res.json(favorites);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch favorites', error: err });
  }
}
