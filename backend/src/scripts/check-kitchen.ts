import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkKitchenData() {
    console.log('Checking kitchen user data...\n');

    // Check a kitchen user
    const user = await prisma.user.findUnique({
        where: { email: 'bellaitalia@kitchen.com' }
    });

    console.log('User:', JSON.stringify(user, null, 2));

    if (user) {
        const kitchen = await prisma.kitchen.findUnique({
            where: { ownerId: user.id }
        });
        console.log('\nKitchen:', JSON.stringify(kitchen, null, 2));
    }

    await prisma.$disconnect();
}

checkKitchenData().catch(console.error);
