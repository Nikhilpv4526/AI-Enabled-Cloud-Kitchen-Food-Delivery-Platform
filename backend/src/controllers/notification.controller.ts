import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';

const NotificationSchema = z.object({
  userId: z.string(),
  type: z.string(),
  title: z.string(),
  message: z.string(),
  actionUrl: z.string().optional(),
  metadata: z.any().optional(),
});

export async function getNotifications(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    const notifications = await prisma.notification.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' }
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch notifications', error: err });
  }
}

export async function markAsRead(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ message: 'Could not update notification', error: err });
  }
}

export async function createNotification(req: Request, res: Response) {
  try {
    const data = NotificationSchema.parse(req.body);
    const notification = await prisma.notification.create({ data });
    res.status(201).json(notification);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Could not create notification', error: err });
  }
}
