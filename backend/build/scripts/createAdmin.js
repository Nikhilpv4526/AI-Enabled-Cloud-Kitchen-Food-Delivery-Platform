"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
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
        const hashedPassword = await bcryptjs_1.default.hash('admin123', 10);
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
    }
    catch (error) {
        console.error('Error creating admin user:', error);
    }
    finally {
        await prisma.$disconnect();
    }
}
createAdminUser();
