import { Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';

const CreateReviewSchema = z.object({
  dishId: z.string().optional(),
  kitchenId: z.string().optional(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, 'Comment must be at least 10 characters'),
  images: z.array(z.string().url()).optional()
}).refine(data => data.dishId || data.kitchenId, {
  message: 'Either dishId or kitchenId must be provided'
});

/**
 * Create a review for a dish or kitchen
 * Must have ordered from the kitchen to review
 */
export async function createReview(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.userId;
    const validatedData = CreateReviewSchema.parse(req.body);

    // Verify user has ordered from this kitchen
    let kitchenId = validatedData.kitchenId;

    if (validatedData.dishId) {
      const dish = await prisma.dish.findUnique({
        where: { id: validatedData.dishId }
      });
      if (!dish) {
        return res.status(404).json({ message: 'Dish not found' });
      }
      kitchenId = dish.kitchenId;
    }

    // Check if user has a delivered order from this kitchen
    const hasOrdered = await prisma.order.findFirst({
      where: {
        userId,
        kitchenId,
        status: 'DELIVERED'
      }
    });

    if (!hasOrdered) {
      return res.status(403).json({
        message: 'You must have a delivered order from this kitchen to leave a review'
      });
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        userId,
        dishId: validatedData.dishId,
        kitchenId,
        rating: validatedData.rating,
        comment: validatedData.comment,
        images: validatedData.images || [],
        helpful: 0
      }
    });

    // Update dish rating if reviewing a dish
    if (validatedData.dishId) {
      await updateDishRating(validatedData.dishId);
    }

    // Update kitchen rating
    await updateKitchenRating(kitchenId!);

    res.status(201).json({
      message: 'Review created successfully',
      review
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        message: 'Validation error',
        errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
      });
    }
    console.error('Create review error:', err);
    res.status(500).json({ message: 'Could not create review', error: err });
  }
}

/**
 * Get reviews for a dish
 */
export async function getDishReviews(req: AuthRequest, res: Response) {
  try {
    const { dishId } = req.params;

    const reviews = await prisma.review.findMany({
      where: { dishId },
      orderBy: { createdAt: 'desc' }
    });

    // Fetch user details for each review
    const reviewsWithUser = await Promise.all(
      reviews.map(async (review) => {
        const user = await prisma.user.findUnique({
          where: { id: review.userId },
          select: { id: true, name: true, avatar: true }
        });
        return { ...review, user };
      })
    );

    res.json({
      count: reviewsWithUser.length,
      reviews: reviewsWithUser
    });
  } catch (err) {
    console.error('Get dish reviews error:', err);
    res.status(500).json({ message: 'Could not fetch reviews', error: err });
  }
}

/**
 * Get reviews for a kitchen
 */
export async function getKitchenReviews(req: AuthRequest, res: Response) {
  try {
    const { kitchenId } = req.params;

    const reviews = await prisma.review.findMany({
      where: { kitchenId },
      orderBy: { createdAt: 'desc' }
    });

    // Fetch user details for each review
    const reviewsWithUser = await Promise.all(
      reviews.map(async (review) => {
        const user = await prisma.user.findUnique({
          where: { id: review.userId },
          select: { id: true, name: true, avatar: true }
        });
        return { ...review, user };
      })
    );

    res.json({
      count: reviewsWithUser.length,
      reviews: reviewsWithUser
    });
  } catch (err) {
    console.error('Get kitchen reviews error:', err);
    res.status(500).json({ message: 'Could not fetch reviews', error: err });
  }
}

// Helper function to update dish rating
async function updateDishRating(dishId: string) {
  const reviews = await prisma.review.findMany({
    where: { dishId }
  });

  if (reviews.length === 0) return;

  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  await prisma.dish.update({
    where: { id: dishId },
    data: {
      rating: Math.round(avgRating * 10) / 10, // Round to 1 decimal
      reviewCount: reviews.length
    }
  });
}

// Helper function to update kitchen rating
async function updateKitchenRating(kitchenId: string) {
  const reviews = await prisma.review.findMany({
    where: { kitchenId }
  });

  if (reviews.length === 0) return;

  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  await prisma.kitchen.update({
    where: { id: kitchenId },
    data: {
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: reviews.length
    }
  });
}
