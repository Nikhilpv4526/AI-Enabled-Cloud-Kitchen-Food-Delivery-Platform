import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

/**
 * Get all pending kitchens (isApproved: false)
 * Admin only
 */
export async function getPendingKitchens(req: Request, res: Response) {
    try {
        const pendingKitchens = await prisma.kitchen.findMany({
            where: { isApproved: false },
            orderBy: { createdAt: 'desc' }
        });

        // Fetch owner details for each kitchen
        const kitchensWithOwners = await Promise.all(
            pendingKitchens.map(async (kitchen) => {
                const owner = await prisma.user.findUnique({
                    where: { id: kitchen.ownerId },
                    select: { id: true, name: true, email: true, phone: true }
                });
                return { ...kitchen, owner };
            })
        );

        res.json({
            count: kitchensWithOwners.length,
            kitchens: kitchensWithOwners
        });
    } catch (err) {
        console.error('Error fetching pending kitchens:', err);
        res.status(500).json({ message: 'Could not fetch pending kitchens', error: err });
    }
}

/**
 * Get all kitchens (approved and pending)
 * Admin only
 */
export async function getAllKitchensAdmin(req: Request, res: Response) {
    try {
        const { status } = req.query;
        const filter: any = {};

        if (status === 'approved') filter.isApproved = true;
        if (status === 'pending') filter.isApproved = false;

        const kitchens = await prisma.kitchen.findMany({
            where: filter,
            orderBy: { createdAt: 'desc' }
        });

        // Fetch owner details
        const kitchensWithOwners = await Promise.all(
            kitchens.map(async (kitchen) => {
                const owner = await prisma.user.findUnique({
                    where: { id: kitchen.ownerId },
                    select: { id: true, name: true, email: true, phone: true }
                });
                return { ...kitchen, owner };
            })
        );

        res.json({
            count: kitchensWithOwners.length,
            kitchens: kitchensWithOwners
        });
    } catch (err) {
        console.error('Error fetching kitchens:', err);
        res.status(500).json({ message: 'Could not fetch kitchens', error: err });
    }
}

/**
 * Approve a kitchen
 * Admin only
 */
export async function approveKitchen(req: AuthRequest, res: Response) {
    try {
        const { id } = req.params;

        // Check if kitchen exists
        const kitchen = await prisma.kitchen.findUnique({
            where: { id }
        });

        if (!kitchen) {
            return res.status(404).json({ message: 'Kitchen not found' });
        }

        if (kitchen.isApproved) {
            return res.status(400).json({ message: 'Kitchen is already approved' });
        }

        // Approve the kitchen
        const updatedKitchen = await prisma.kitchen.update({
            where: { id },
            data: { isApproved: true }
        });

        // Optional: Send notification to kitchen owner
        // You can implement email notification here

        res.json({
            message: 'Kitchen approved successfully',
            kitchen: updatedKitchen
        });
    } catch (err) {
        console.error('Error approving kitchen:', err);
        res.status(500).json({ message: 'Could not approve kitchen', error: err });
    }
}

/**
 * Reject a kitchen (delete it)
 * Admin only
 */
export async function rejectKitchen(req: AuthRequest, res: Response) {
    try {
        const { id } = req.params;
        const { reason } = req.body; // Optional rejection reason

        // Check if kitchen exists
        const kitchen = await prisma.kitchen.findUnique({
            where: { id }
        });

        if (!kitchen) {
            return res.status(404).json({ message: 'Kitchen not found' });
        }

        if (kitchen.isApproved) {
            return res.status(400).json({
                message: 'Cannot reject an already approved kitchen. Please deactivate instead.'
            });
        }

        // Delete the kitchen
        await prisma.kitchen.delete({
            where: { id }
        });

        // Reset user role back to CUSTOMER
        await prisma.user.update({
            where: { id: kitchen.ownerId },
            data: {
                role: 'CUSTOMER',
                kitchenId: null
            }
        });

        // Optional: Send rejection notification with reason
        // You can implement email notification here

        res.json({
            message: 'Kitchen rejected and removed',
            reason: reason || 'No reason provided'
        });
    } catch (err) {
        console.error('Error rejecting kitchen:', err);
        res.status(500).json({ message: 'Could not reject kitchen', error: err });
    }
}
