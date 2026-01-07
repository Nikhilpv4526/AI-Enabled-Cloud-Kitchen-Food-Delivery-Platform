// Script to create test promo codes
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createTestPromoCodes() {
    try {
        // Create WELCOME10 promo code
        const promo1 = await prisma.promoCode.upsert({
            where: { code: 'WELCOME10' },
            update: {},
            create: {
                code: 'WELCOME10',
                description: 'Welcome discount - 10% off',
                discountType: 'PERCENTAGE',
                discountValue: 10,
                minOrderAmount: 0,
                maxDiscount: 50,
                validFrom: new Date(),
                validUntil: new Date('2025-12-31'),
                usageLimit: 1000,
                usageCount: 0,
                isActive: true
            }
        });

        // Create SAVE20 promo code
        const promo2 = await prisma.promoCode.upsert({
            where: { code: 'SAVE20' },
            update: {},
            create: {
                code: 'SAVE20',
                description: 'Save $20 on orders above $50',
                discountType: 'FIXED',
                discountValue: 20,
                minOrderAmount: 50,
                maxDiscount: 20,
                validFrom: new Date(),
                validUntil: new Date('2025-12-31'),
                usageLimit: 500,
                usageCount: 0,
                isActive: true
            }
        });

        console.log('✅ Test promo codes created:');
        console.log('  - WELCOME10:', promo1);
        console.log('  - SAVE20:', promo2);
    } catch (error) {
        console.error('❌ Error creating promo codes:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createTestPromoCodes();
