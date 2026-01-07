"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireApprovedKitchen = requireApprovedKitchen;
const database_1 = require("../config/database");
/**
 * Middleware to check if the authenticated user has an approved kitchen
 * Use this on routes that require an approved kitchen (e.g., creating dishes)
 */
async function requireApprovedKitchen(req, res, next) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const userId = req.user.userId;
        // Find kitchen owned by this user
        const kitchen = await database_1.prisma.kitchen.findUnique({
            where: { ownerId: userId }
        });
        if (!kitchen) {
            return res.status(404).json({
                message: 'No kitchen found. Please register your kitchen first.'
            });
        }
        if (!kitchen.isApproved) {
            return res.status(403).json({
                message: 'Your kitchen is pending approval. Please wait for admin approval before adding dishes.',
                kitchenStatus: 'pending'
            });
        }
        // Attach kitchen to request for use in controller
        req.kitchen = kitchen;
        next();
    }
    catch (err) {
        console.error('Kitchen authorization error:', err);
        return res.status(500).json({ message: 'Authorization check failed' });
    }
}
