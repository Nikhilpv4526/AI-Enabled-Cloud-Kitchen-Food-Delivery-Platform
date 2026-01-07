"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seed...\n');
    // Create admin user
    const adminPassword = await bcryptjs_1.default.hash('admin123', 10);
    await prisma.user.upsert({
        where: { email: 'admin@cloudkitchen.com' },
        update: {},
        create: {
            email: 'admin@cloudkitchen.com',
            password: adminPassword,
            name: 'Admin User',
            role: 'ADMIN',
            phone: '1234567890'
        }
    });
    console.log('✓ Admin user created');
    // Create test customer
    const customerPassword = await bcryptjs_1.default.hash('customer123', 10);
    await prisma.user.upsert({
        where: { email: 'customer@test.com' },
        update: {},
        create: {
            email: 'customer@test.com',
            password: customerPassword,
            name: 'Test Customer',
            role: 'CUSTOMER',
            phone: '9999999999'
        }
    });
    console.log('✓ Test customer created');
    // Kitchen data from frontend mockData.ts
    const kitchens = [
        {
            email: 'bellaitalia@kitchen.com',
            name: 'Bella Italia',
            cuisine: 'Italian',
            description: 'Authentic Italian cuisine from the heart of Rome',
            image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
            coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200',
            address: 'MG Road, Bangalore',
            phone: '9876543210',
            deliveryTime: '25-35 min',
            minimumOrder: 15,
            dishes: [
                { name: 'Margherita Pizza', price: 12.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800', description: 'Classic Italian pizza with fresh mozzarella, basil, and tomato sauce on a crispy thin crust.', prepTime: 20 },
                { name: 'Pasta Carbonara', price: 14.99, category: 'Pasta', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800', description: 'Creamy pasta with pancetta, eggs, parmesan, and black pepper.', prepTime: 18 }
            ]
        },
        {
            email: 'spiceroute@kitchen.com',
            name: 'Spice Route',
            cuisine: 'Indian',
            description: 'Traditional Indian flavors and aromatic spices',
            image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
            coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200',
            address: 'Indiranagar, Bangalore',
            phone: '9876543211',
            deliveryTime: '30-40 min',
            minimumOrder: 12,
            dishes: [
                { name: 'Chicken Tikka Masala', price: 15.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800', description: 'Tender chicken pieces in a rich, creamy tomato-based sauce with aromatic spices.', prepTime: 25 },
                { name: 'Butter Chicken', price: 16.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800', description: 'Tender chicken in a rich, creamy tomato and butter sauce with Indian spices.', prepTime: 25 }
            ]
        },
        {
            email: 'tokyoexpress@kitchen.com',
            name: 'Tokyo Express',
            cuisine: 'Japanese',
            description: 'Fresh sushi and Japanese delicacies',
            image: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800',
            coverImage: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=1200',
            address: 'Koramangala, Bangalore',
            phone: '9876543212',
            deliveryTime: '35-45 min',
            minimumOrder: 20,
            dishes: [
                { name: 'Sushi Platter', price: 22.99, category: 'Sushi', image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800', description: 'Assorted sushi rolls with salmon, tuna, and vegetables, served with wasabi and soy sauce.', prepTime: 30 },
                { name: 'Salmon Sashimi', price: 18.99, category: 'Sushi', image: 'https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=800', description: 'Fresh sliced salmon served with wasabi and soy sauce.', prepTime: 15 }
            ]
        },
        {
            email: 'bangkokstreet@kitchen.com',
            name: 'Bangkok Street',
            cuisine: 'Thai',
            description: 'Authentic Thai street food experience',
            image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
            coverImage: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1200',
            address: 'Whitefield, Bangalore',
            phone: '9876543213',
            deliveryTime: '25-35 min',
            minimumOrder: 15,
            dishes: [
                { name: 'Pad Thai', price: 14.99, category: 'Noodles', image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800', description: 'Stir-fried rice noodles with shrimp, peanuts, bean sprouts, and tamarind sauce.', prepTime: 20 },
                { name: 'Green Curry', price: 15.99, category: 'Curry', image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800', description: 'Spicy Thai green curry with coconut milk, vegetables, and your choice of protein.', prepTime: 22 }
            ]
        },
        {
            email: 'meddelight@kitchen.com',
            name: 'Mediterranean Delight',
            cuisine: 'Mediterranean',
            description: 'Fresh Mediterranean and Greek specialties',
            image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800',
            coverImage: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200',
            address: 'HSR Layout, Bangalore',
            phone: '9876543214',
            deliveryTime: '20-30 min',
            minimumOrder: 10,
            dishes: [
                { name: 'Caesar Salad', price: 9.99, category: 'Salads', image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800', description: 'Fresh romaine lettuce with parmesan cheese, croutons, and classic Caesar dressing.', prepTime: 10 },
                { name: 'Greek Gyro', price: 11.99, category: 'Wraps', image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800', description: 'Seasoned lamb and beef with tzatziki sauce, tomatoes, and onions in warm pita bread.', prepTime: 15 }
            ]
        },
        {
            email: 'burgerhouse@kitchen.com',
            name: 'Burger House',
            cuisine: 'American',
            description: 'Gourmet burgers and American classics',
            image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800',
            coverImage: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200',
            address: 'BTM Layout, Bangalore',
            phone: '9876543215',
            deliveryTime: '20-25 min',
            minimumOrder: 12,
            dishes: [
                { name: 'Beef Burger', price: 13.99, category: 'Burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800', description: 'Juicy beef patty with lettuce, tomato, onions, pickles, and special sauce on a toasted bun.', prepTime: 15 },
                { name: 'Crispy Chicken Wings', price: 12.99, category: 'Appetizers', image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=800', description: 'Perfectly seasoned and fried chicken wings with your choice of sauce.', prepTime: 18 }
            ]
        }
    ];
    for (const kitchenData of kitchens) {
        // Create kitchen user
        const kitchenPassword = await bcryptjs_1.default.hash('kitchen123', 10);
        const kitchenUser = await prisma.user.upsert({
            where: { email: kitchenData.email },
            update: {},
            create: {
                email: kitchenData.email,
                password: kitchenPassword,
                name: kitchenData.name,
                role: 'KITCHEN',
                phone: kitchenData.phone
            }
        });
        // Create kitchen
        const kitchen = await prisma.kitchen.upsert({
            where: { ownerId: kitchenUser.id },
            update: {},
            create: {
                ownerId: kitchenUser.id,
                name: kitchenData.name,
                cuisine: kitchenData.cuisine,
                description: kitchenData.description,
                image: kitchenData.image,
                coverImage: kitchenData.coverImage,
                deliveryTime: kitchenData.deliveryTime,
                minimumOrder: kitchenData.minimumOrder,
                address: kitchenData.address,
                phone: kitchenData.phone,
                email: kitchenData.email,
                isActive: true,
                isApproved: true,
                businessLicense: 'BL' + Math.random().toString(36).substring(7).toUpperCase(),
                fssaiNumber: 'FSSAI' + Math.random().toString(36).substring(7).toUpperCase()
            }
        });
        // Update user with kitchenId
        await prisma.user.update({
            where: { id: kitchenUser.id },
            data: { kitchenId: kitchen.id }
        });
        // Create dishes
        for (const dishData of kitchenData.dishes) {
            const existing = await prisma.dish.findFirst({
                where: {
                    kitchenId: kitchen.id,
                    name: dishData.name
                }
            });
            if (!existing) {
                await prisma.dish.create({
                    data: {
                        kitchenId: kitchen.id,
                        name: dishData.name,
                        description: dishData.description,
                        price: dishData.price,
                        category: dishData.category,
                        image: dishData.image,
                        isAvailable: true,
                        preparationTime: dishData.prepTime,
                        isVegetarian: !dishData.name.toLowerCase().includes('chicken') &&
                            !dishData.name.toLowerCase().includes('beef') &&
                            !dishData.name.toLowerCase().includes('salmon') &&
                            !dishData.name.toLowerCase().includes('lamb'),
                        allergens: [],
                        ingredients: []
                    }
                });
            }
        }
        console.log(`✓ Created kitchen: ${kitchenData.name} with ${kitchenData.dishes.length} dishes`);
    }
    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('   Admin:    admin@cloudkitchen.com / admin123');
    console.log('   Customer: customer@test.com / customer123');
    console.log('   Kitchens: [name]@kitchen.com / kitchen123');
}
main()
    .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
