"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePromoCode = validatePromoCode;
exports.createPromoCode = createPromoCode;
exports.getAllPromoCodes = getAllPromoCodes;
exports.updatePromoCode = updatePromoCode;
exports.deletePromoCode = deletePromoCode;
const database_1 = require("../config/database");
const zod_1 = require("zod");
const ValidatePromoSchema = zod_1.z.object({
    code: zod_1.z.string(),
    orderTotal: zod_1.z.number().positive(),
});
// Validate and apply promo code
async function validatePromoCode(req, res) {
    try {
        const userId = req.user.id;
        const { code, orderTotal } = ValidatePromoSchema.parse(req.body);
        // Find promo code
        const promoCode = await database_1.prisma.promoCode.findUnique({
            where: { code: code.toUpperCase() }
        });
        if (!promoCode) {
            return res.status(404).json({ error: 'Invalid promo code' });
        }
        // Check if active
        if (!promoCode.isActive) {
            return res.status(400).json({ error: 'This promo code is no longer active' });
        }
        // Check expiration
        if (new Date() > promoCode.expiresAt) {
            return res.status(400).json({ error: 'This promo code has expired' });
        }
        // Check usage limit
        if (promoCode.usageLimit && promoCode.usageCount >= promoCode.usageLimit) {
            return res.status(400).json({ error: 'This promo code has reached its usage limit' });
        }
        // Check minimum order
        if (orderTotal < promoCode.minimumOrder) {
            return res.status(400).json({
                error: `Minimum order of $${promoCode.minimumOrder.toFixed(2)} required for this promo code`
            });
        }
        // Calculate discount
        let discount = 0;
        if (promoCode.discountType === 'PERCENTAGE') {
            discount = (orderTotal * promoCode.discountValue) / 100;
            if (promoCode.maxDiscount && discount > promoCode.maxDiscount) {
                discount = promoCode.maxDiscount;
            }
        }
        else if (promoCode.discountType === 'FIXED') {
            discount = promoCode.discountValue;
        }
        else if (promoCode.discountType === 'FREE_DELIVERY') {
            discount = 2.99; // Standard delivery fee
        }
        // Ensure discount doesn't exceed order total
        discount = Math.min(discount, orderTotal);
        res.json({
            valid: true,
            code: promoCode.code,
            description: promoCode.description,
            discount: Math.round(discount * 100) / 100,
            discountType: promoCode.discountType,
            finalTotal: Math.round((orderTotal - discount) * 100) / 100
        });
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        console.error('Validate promo code error:', err);
        res.status(500).json({ message: 'Could not validate promo code', error: err });
    }
}
// Create promo code (admin only)
async function createPromoCode(req, res) {
    try {
        const promoData = req.body;
        const promoCode = await database_1.prisma.promoCode.create({
            data: {
                code: promoData.code.toUpperCase(),
                description: promoData.description,
                discountType: promoData.discountType,
                discountValue: promoData.discountValue,
                minimumOrder: promoData.minimumOrder || 0,
                maxDiscount: promoData.maxDiscount,
                expiresAt: new Date(promoData.expiresAt),
                usageLimit: promoData.usageLimit || 0,
                usageCount: 0,
                isActive: true,
            }
        });
        res.status(201).json({
            message: 'Promo code created successfully',
            promoCode
        });
    }
    catch (err) {
        console.error('Create promo code error:', err);
        if (err.code === 'P2002') {
            return res.status(400).json({ error: 'Promo code already exists' });
        }
        res.status(500).json({ message: 'Could not create promo code', error: err });
    }
}
// Get all promo codes (admin only)
async function getAllPromoCodes(req, res) {
    try {
        const promoCodes = await database_1.prisma.promoCode.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json({ promoCodes, count: promoCodes.length });
    }
    catch (err) {
        console.error('Get promo codes error:', err);
        res.status(500).json({ message: 'Could not fetch promo codes', error: err });
    }
}
// Update promo code (admin only)
async function updatePromoCode(req, res) {
    try {
        const { id } = req.params;
        const updateData = req.body;
        const promoCode = await database_1.prisma.promoCode.update({
            where: { id },
            data: updateData
        });
        res.json({
            message: 'Promo code updated successfully',
            promoCode
        });
    }
    catch (err) {
        console.error('Update promo code error:', err);
        res.status(500).json({ message: 'Could not update promo code', error: err });
    }
}
// Delete promo code (admin only)
async function deletePromoCode(req, res) {
    try {
        const { id } = req.params;
        await database_1.prisma.promoCode.delete({
            where: { id }
        });
        res.json({ message: 'Promo code deleted successfully' });
    }
    catch (err) {
        console.error('Delete promo code error:', err);
        res.status(500).json({ message: 'Could not delete promo code', error: err });
    }
}
