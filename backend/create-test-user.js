const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createTestUser() {
    try {
        // Check if user already exists
        const existing = await prisma.user.findUnique({
            where: { email: 'trial@gmail.com' }
        });

        if (existing) {
            console.log('✅ User already exists:', existing.email);
            await prisma.$disconnect();
            return;
        }

        // Create new user
        const hashedPassword = await bcrypt.hash('password', 10);
        const user = await prisma.user.create({
            data: {
                name: 'Test Customer',
                email: 'trial@gmail.com',
                password: hashedPassword,
                role: 'CUSTOMER',
                phone: '1234567890'
            }
        });

        console.log('✅ User created successfully!');
        console.log('Email:', user.email);
        console.log('Password: password');
        console.log('Role:', user.role);

        await prisma.$disconnect();
    } catch (error) {
        console.error('❌ Error creating user:', error.message);
        await prisma.$disconnect();
        process.exit(1);
    }
}

createTestUser();
