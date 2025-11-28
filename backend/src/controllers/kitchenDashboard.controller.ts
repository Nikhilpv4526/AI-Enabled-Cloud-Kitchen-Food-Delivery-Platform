import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';

const StatusSchema = z.object({
  status: z.string(), // Only allows: CONFIRMED, PREPARING, READY, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
});

const PrepTimeSchema = z.object({
  estimatedDeliveryTime: z.string().or(z.date()),
});

export async function updateOrderStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status } = StatusSchema.parse(req.body);
    const order = await prisma.order.update({ where: { id }, data: { status } });
    res.json(order);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Could not update order status', error: err });
  }
}

export async function updatePrepTime(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { estimatedDeliveryTime } = PrepTimeSchema.parse(req.body);
    const order = await prisma.order.update({ where: { id }, data: { estimatedDeliveryTime: new Date(estimatedDeliveryTime) } });
    res.json(order);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Could not update preparation time', error: err });
  }
}
