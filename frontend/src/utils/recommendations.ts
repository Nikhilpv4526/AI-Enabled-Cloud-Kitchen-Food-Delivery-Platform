// AI-Powered Recommendation Algorithm

interface Order {
    id: string;
    items: Array<{
        dishId: string;
        dish: {
            id: string;
            name: string;
            category: string;
            kitchenId: string;
        };
    }>;
}

interface Dish {
    id: string;
    name: string;
    category: string;
    kitchenId: string;
    rating: number;
    price: number;
}

export function getRecommendations(
    userOrders: Order[],
    allDishes: Dish[],
    limit: number = 6
): Array<{ dish: Dish; reason: string; score: number }> {
    if (!userOrders || userOrders.length === 0) {
        // For new users, recommend popular dishes
        return allDishes
            .sort((a, b) => b.rating - a.rating)
            .slice(0, limit)
            .map(dish => ({
                dish,
                reason: 'Popular choice',
                score: dish.rating
            }));
    }

    // Extract user preferences
    const orderedDishIds = new Set<string>();
    const categoryFrequency: Record<string, number> = {};
    const kitchenFrequency: Record<string, number> = {};

    userOrders.forEach(order => {
        order.items?.forEach(item => {
            if (item.dish) {
                orderedDishIds.add(item.dish.id);
                categoryFrequency[item.dish.category] = (categoryFrequency[item.dish.category] || 0) + 1;
                kitchenFrequency[item.dish.kitchenId] = (kitchenFrequency[item.dish.kitchenId] || 0) + 1;
            }
        });
    });

    // Get favorite categories and kitchens
    const favoriteCategories = Object.entries(categoryFrequency)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([cat]) => cat);

    const favoriteKitchens = Object.entries(kitchenFrequency)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([kid]) => kid);

    // Score dishes
    const recommendations = allDishes
        .filter(dish => !orderedDishIds.has(dish.id)) // Exclude already ordered
        .map(dish => {
            let score = dish.rating * 10; // Base score from rating
            let reason = 'Recommended for you';

            // Boost score for favorite categories
            if (favoriteCategories.includes(dish.category)) {
                score += 30;
                reason = `You love ${dish.category}`;
            }

            // Boost score for favorite kitchens
            if (favoriteKitchens.includes(dish.kitchenId)) {
                score += 20;
                reason = 'From your favorite kitchen';
            }

            // Boost highly rated dishes
            if (dish.rating >= 4.5) {
                score += 15;
                if (reason === 'Recommended for you') {
                    reason = 'Highly rated';
                }
            }

            return { dish, reason, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

    return recommendations;
}

export function getCollaborativeRecommendations(
    currentDish: Dish,
    allOrders: Order[],
    allDishes: Dish[],
    limit: number = 4
): Dish[] {
    // Find orders that contain the current dish
    const relatedOrders = allOrders.filter(order =>
        order.items?.some(item => item.dish?.id === currentDish.id)
    );

    // Count frequency of other dishes in those orders
    const dishFrequency: Record<string, number> = {};
    relatedOrders.forEach(order => {
        order.items?.forEach(item => {
            if (item.dish && item.dish.id !== currentDish.id) {
                dishFrequency[item.dish.id] = (dishFrequency[item.dish.id] || 0) + 1;
            }
        });
    });

    // Get top dishes
    const recommendedIds = Object.entries(dishFrequency)
        .sort(([, a], [, b]) => b - a)
        .slice(0, limit)
        .map(([id]) => id);

    return allDishes.filter(dish => recommendedIds.includes(dish.id));
}
