// Script to check and fix kitchen owner IDs
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkKitchenOwners() {
    try {
        // Get all kitchens
        const kitchens = await prisma.kitchen.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                ownerId: true
            }
        });

        console.log('📋 Kitchens in database:');
        kitchens.forEach(k => {
            console.log(`  - ${k.name} (${k.email})`);
            console.log(`    Owner ID: ${k.ownerId}`);
        });

        // Get all users with kitchen role
        const kitchenUsers = await prisma.user.findMany({
            where: { role: 'KITCHEN' },
            select: {
                id: true,
                name: true,
                email: true
            }
        });

        console.log('\n👥 Kitchen users:');
        kitchenUsers.forEach(u => {
            console.log(`  - ${u.name} (${u.email})`);
            console.log(`    User ID: ${u.id}`);
        });

        // Try to match and fix
        for (const kitchen of kitchens) {
            const matchingUser = kitchenUsers.find(u => u.email === kitchen.email);
            if (matchingUser && kitchen.ownerId !== matchingUser.id) {
                console.log(`\n🔧 Fixing ${kitchen.name}: ${kitchen.ownerId} → ${matchingUser.id}`);
                await prisma.kitchen.update({
                    where: { id: kitchen.id },
                    data: { ownerId: matchingUser.id }
                });
                console.log('✅ Fixed!');
            }
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkKitchenOwners();
