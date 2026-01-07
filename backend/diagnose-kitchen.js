// Diagnostic script for kitchen ownership
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function diagnoseKitchen() {
    try {
        console.log('=== KITCHEN OWNERSHIP DIAGNOSTIC ===\n');

        // Find the user who logged in
        const kitchenUser = await prisma.user.findUnique({
            where: { email: 'bellaitalia@kitchen.com' }
        });

        if (!kitchenUser) {
            console.log('❌ No user found with email bellaitalia@kitchen.com');
            return;
        }

        console.log('✅ Kitchen User Found:');
        console.log(`   ID: ${kitchenUser.id}`);
        console.log(`   Name: ${kitchenUser.name}`);
        console.log(`   Email: ${kitchenUser.email}`);
        console.log(`   Role: ${kitchenUser.role}\n`);

        // Find kitchen with this owner ID
        const kitchen = await prisma.kitchen.findUnique({
            where: { ownerId: kitchenUser.id }
        });

        if (!kitchen) {
            console.log('❌ No kitchen found with ownerId:', kitchenUser.id);

            // Check if there's a kitchen with matching email
            const kitchenByEmail = await prisma.kitchen.findUnique({
                where: { email: 'bellaitalia@kitchen.com' }
            });

            if (kitchenByEmail) {
                console.log('\n🔧 Found kitchen with matching email but wrong ownerId:');
                console.log(`   Kitchen ID: ${kitchenByEmail.id}`);
                console.log(`   Kitchen Name: ${kitchenByEmail.name}`);
                console.log(`   Current ownerId: ${kitchenByEmail.ownerId}`);
                console.log(`   Should be: ${kitchenUser.id}`);

                console.log('\n🔨 Fixing owner ID...');
                await prisma.kitchen.update({
                    where: { id: kitchenByEmail.id },
                    data: { ownerId: kitchenUser.id }
                });
                console.log('✅ Owner ID fixed!');
            }
        } else {
            console.log('✅ Kitchen Found:');
            console.log(`   ID: ${kitchen.id}`);
            console.log(`   Name: ${kitchen.name}`);
            console.log(`   Email: ${kitchen.email}`);
            console.log(`   Owner ID: ${kitchen.ownerId}`);
            console.log(`   Approved: ${kitchen.isApproved}`);
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

diagnoseKitchen();
