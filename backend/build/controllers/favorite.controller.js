"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addFavorite = addFavorite;
exports.removeFavorite = removeFavorite;
exports.getFavorites = getFavorites;
exports.checkFavorite = checkFavorite;
const database_1 = require("../config/database");
const zod_1 = require("zod");
const FavoriteSchema = zod_1.z.object({
    dishId: zod_1.z.string(),
});
// Add to favorites
async function addFavorite(req, res) {
    try {
        const userId = req.user.userId;
        const { dishId } = FavoriteSchema.parse(req.body);
        // Check if dish exists
        const dish = await database_1.prisma.dish.findUnique({
            where: { id: dishId }
        });
        if (!dish) {
            return res.status(404).json({ error: 'Dish not found' });
        }
        // Check if already favorited
        const existingFavorite = await database_1.prisma.favorite.findFirst({
            where: { userId, dishId }
        });
        if (existingFavorite) {
            return res.status(400).json({ error: 'Dish already in favorites' });
        }
        // Add to favorites
        const favorite = await database_1.prisma.favorite.create({
            data: { userId, dishId }
        });
        res.status(201).json({
            message: 'Added to favorites',
            favorite
        });
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Could not add favorite', error: err });
    }
}
// Remove from favorites
async function removeFavorite(req, res) {
    try {
        const userId = req.user.userId;
        const { dishId } = req.params;
        if (!dishId) {
            return res.status(400).json({ message: 'Dish ID is required' });
        }
        // Find and delete favorite
        const favorite = await database_1.prisma.favorite.findFirst({
            where: { userId, dishId }
        });
        if (!favorite) {
            return res.status(404).json({ error: 'Favorite not found' });
        }
        await database_1.prisma.favorite.delete({
            where: { id: favorite.id }
        });
        res.json({ message: 'Removed from favorites' });
    }
    catch (err) {
        res.status(500).json({ message: 'Could not remove favorite', error: err });
    }
}
// Get user's favorites with dish and kitchen details
async function getFavorites(req, res) {
    try {
        const userId = req.user.userId;
        const favorites = await database_1.prisma.favorite.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
        // Get dish details for each favorite
        const dishIds = favorites.map(f => f.dishId);
        const dishes = await database_1.prisma.dish.findMany({
            where: { id: { in: dishIds } }
        });
        // Get kitchen details for each dish
        const kitchenIds = [...new Set(dishes.map(d => d.kitchenId))];
        const kitchens = await database_1.prisma.kitchen.findMany({
            where: { id: { in: kitchenIds } }
        });
        // Map dishes with kitchen info
        const dishesWithKitchen = dishes.map(dish => ({
            ...dish,
            kitchen: kitchens.find(k => k.id === dish.kitchenId)
        }));
        res.json({
            favorites: dishesWithKitchen,
            count: dishesWithKitchen.length
        });
    }
    catch (err) {
        res.status(500).json({ message: 'Could not fetch favorites', error: err });
    }
}
// Check if dish is favorited
async function checkFavorite(req, res) {
    try {
        const userId = req.user.userId;
        const { dishId } = req.params;
        const favorite = await database_1.prisma.favorite.findFirst({
            where: { userId, dishId }
        });
        res.json({ isFavorite: !!favorite });
    }
    catch (err) {
        res.status(500).json({ message: 'Could not check favorite', error: err });
    }
}
