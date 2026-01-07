"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllDishes = getAllDishes;
exports.getDishesByKitchen = getDishesByKitchen;
exports.getDishById = getDishById;
exports.createDish = createDish;
exports.updateDish = updateDish;
exports.deleteDish = deleteDish;
exports.toggleDishAvailability = toggleDishAvailability;
const database_1 = require("../config/database");
const zod_1 = require("zod");
// Schema without kitchenId - it comes from authenticated user
const DishSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Dish name is required'),
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters'),
    price: zod_1.z.number().min(0, 'Price must be positive'),
    image: zod_1.z.string().url('Valid image URL is required'),
    category: zod_1.z.string().min(2, 'Category is required'),
    preparationTime: zod_1.z.number().min(1, 'Preparation time must be at least 1 minute'),
    isVegetarian: zod_1.z.boolean().optional(),
    isVegan: zod_1.z.boolean().optional(),
    allergens: zod_1.z.array(zod_1.z.string()).optional(),
    ingredients: zod_1.z.array(zod_1.z.string()).optional(),
    calories: zod_1.z.number().optional(),
    isAvailable: zod_1.z.boolean().optional()
});
/**
 * Get all dishes from all approved kitchens
 * Public endpoint for browsing/recommendations
 */
async function getAllDishes(req, res) {
    try {
        // Get all approved and active kitchens
        const approvedKitchens = await database_1.prisma.kitchen.findMany({
            where: {
                isApproved: true,
                isActive: true
            },
            select: { id: true }
        });
        const kitchenIds = approvedKitchens.map(k => k.id);
        // Get all available dishes from those kitchens
        const dishes = await database_1.prisma.dish.findMany({
            where: {
                isAvailable: true,
                kitchenId: { in: kitchenIds }
            }
        });
        res.json(dishes);
    }
    catch (err) {
        console.error('Get all dishes error:', err);
        res.status(500).json({ message: 'Could not fetch dishes', error: err });
    }
}
async function getDishesByKitchen(req, res) {
    try {
        const { kitchenId } = req.params;
        const dishes = await database_1.prisma.dish.findMany({ where: { kitchenId: kitchenId } });
        res.json(dishes);
    }
    catch (err) {
        res.status(500).json({ message: 'Could not fetch dishes', error: err });
    }
}
async function getDishById(req, res) {
    try {
        const { id } = req.params;
        const dish = await database_1.prisma.dish.findUnique({ where: { id } });
        if (!dish)
            return res.status(404).json({ message: 'Dish not found' });
        res.json(dish);
    }
    catch (err) {
        res.status(500).json({ message: 'Could not fetch dish', error: err });
    }
}
/**
 * Create a new dish
 * Requires authenticated user with approved kitchen
 */
async function createDish(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const userId = req.user.userId;
        // Get user's kitchen
        const kitchen = await database_1.prisma.kitchen.findUnique({
            where: { ownerId: userId }
        });
        if (!kitchen) {
            return res.status(404).json({
                message: 'No kitchen found. Please register your kitchen first.'
            });
        }
        // Check if kitchen is approved
        if (!kitchen.isApproved) {
            return res.status(403).json({
                message: 'Your kitchen is pending approval. You cannot add dishes until approved by admin.',
                kitchenStatus: 'pending'
            });
        }
        // Validate dish data
        const validatedData = DishSchema.parse(req.body);
        // Create dish with kitchen ID from authenticated user
        const dish = await database_1.prisma.dish.create({
            data: {
                ...validatedData,
                kitchenId: kitchen.id,
                rating: 0,
                reviewCount: 0,
                isAvailable: validatedData.isAvailable ?? true
            }
        });
        res.status(201).json({
            message: 'Dish created successfully',
            dish
        });
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                message: 'Validation error',
                errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
            });
        }
        console.error('Create dish error:', err);
        res.status(500).json({ message: 'Could not create dish', error: err });
    }
}
/**
 * Update dish
 * Kitchen owner only - must own the dish
 */
async function updateDish(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { id } = req.params;
        const userId = req.user.userId;
        // Get the dish
        const existingDish = await database_1.prisma.dish.findUnique({
            where: { id }
        });
        if (!existingDish) {
            return res.status(404).json({ message: 'Dish not found' });
        }
        // Verify ownership
        const kitchen = await database_1.prisma.kitchen.findUnique({
            where: { id: existingDish.kitchenId }
        });
        if (!kitchen || kitchen.ownerId !== userId) {
            return res.status(403).json({ message: 'Not authorized to update this dish' });
        }
        // Validate and update
        const validatedData = DishSchema.partial().parse(req.body);
        const dish = await database_1.prisma.dish.update({
            where: { id },
            data: validatedData
        });
        res.json({
            message: 'Dish updated successfully',
            dish
        });
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                message: 'Validation error',
                errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
            });
        }
        console.error('Update dish error:', err);
        res.status(500).json({ message: 'Could not update dish', error: err });
    }
}
/**
 * Delete dish
 * Kitchen owner only - must own the dish
 */
async function deleteDish(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { id } = req.params;
        const userId = req.user.userId;
        // Get the dish
        const dish = await database_1.prisma.dish.findUnique({
            where: { id }
        });
        if (!dish) {
            return res.status(404).json({ message: 'Dish not found' });
        }
        // Verify ownership
        const kitchen = await database_1.prisma.kitchen.findUnique({
            where: { id: dish.kitchenId }
        });
        if (!kitchen || kitchen.ownerId !== userId) {
            return res.status(403).json({ message: 'Not authorized to delete this dish' });
        }
        // Delete the dish
        await database_1.prisma.dish.delete({ where: { id } });
        res.json({
            message: 'Dish deleted successfully'
        });
    }
    catch (err) {
        console.error('Delete dish error:', err);
        res.status(500).json({ message: 'Could not delete dish', error: err });
    }
}
/**
 * Toggle dish availability
 * Kitchen owner only
 */
async function toggleDishAvailability(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { id } = req.params;
        const userId = req.user.userId;
        // Get the dish
        const dish = await database_1.prisma.dish.findUnique({
            where: { id }
        });
        if (!dish) {
            return res.status(404).json({ message: 'Dish not found' });
        }
        // Verify ownership
        const kitchen = await database_1.prisma.kitchen.findUnique({
            where: { id: dish.kitchenId }
        });
        if (!kitchen || kitchen.ownerId !== userId) {
            return res.status(403).json({ message: 'Not authorized to update this dish' });
        }
        // Toggle availability
        const updatedDish = await database_1.prisma.dish.update({
            where: { id },
            data: { isAvailable: !dish.isAvailable }
        });
        res.json({
            message: `Dish ${updatedDish.isAvailable ? 'enabled' : 'disabled'} successfully`,
            dish: updatedDish
        });
    }
    catch (err) {
        console.error('Toggle availability error:', err);
        res.status(500).json({ message: 'Could not toggle dish availability', error: err });
    }
}
