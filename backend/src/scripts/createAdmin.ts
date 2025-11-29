import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdminUser() {
    try {
        // Check if admin already exists
        const existingAdmin = await prisma.user.findFirst({
            where: { role: 'ADMIN' }
        });

        if (existingAdmin) {
            console.log('Admin user already exists:');
            console.log('Email:', existingAdmin.email);
            console.log('You can use this account to login at /admin/login');
            return;
        }

        // Create admin user
        const hashedPassword = await bcrypt.hash('admin123', 10);

        const admin = await prisma.user.create({
            data: {
                name: 'Admin User',
                email: 'admin@cloudkitchen.com',
                password: hashedPassword,
                phone: '1234567890',
                role: 'ADMIN'
            }
        });

        console.log('✅ Admin user created successfully!');
        console.log('');
        console.log('Login credentials:');
        console.log('Email: admin@cloudkitchen.com');
        console.log('Password: admin123');
        console.log('');
        console.log('Go to http://localhost:5173/admin/login to login');

    } catch (error) {
        console.error('Error creating admin user:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createAdminUser();
