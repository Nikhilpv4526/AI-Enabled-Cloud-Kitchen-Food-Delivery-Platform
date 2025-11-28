import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';

const AddressSchema = z.object({
  userId: z.string(),
  label: z.string(),
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
  country: z.string().default('USA'),
  isDefault: z.boolean().optional(),
});

export async function addAddress(req: Request, res: Response) {
  try {
    const data = AddressSchema.parse(req.body);
    const address = await prisma.address.create({ data });
    res.status(201).json(address);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Could not add address', error: err });
  }
}

export async function getAddresses(req: Request, res: Response) {
  try {
    const userId = req.query.userId as string || (req as any).user?.userId;
    if (!userId) return res.status(400).json({ message: 'Missing userId' });
    const addresses = await prisma.address.findMany({ where: { userId } });
    res.json(addresses);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch addresses', error: err });
  }
}

export async function deleteAddress(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await prisma.address.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ message: 'Could not delete address', error: err });
  }
}
