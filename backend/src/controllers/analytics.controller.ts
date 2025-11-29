import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

/**
 * Get kitchen analytics
 * Kitchen owner only
 */
export async function getKitchenAnalytics(req: AuthRequest, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const userId = req.user.userId;

        // Get kitchen owned by user
        const kitchen = await prisma.kitchen.findUnique({
            where: { ownerId: userId }
        });

        if (!kitchen) {
            return res.status(404).json({ message: 'No kitchen found for this user' });
        }

        // Get all orders for this kitchen
        const orders = await prisma.order.findMany({
            where: { kitchenId: kitchen.id },
            orderBy: { createdAt: 'desc' }
        });

        // Calculate today's revenue
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayOrders = orders.filter(o => {
            const orderDate = new Date(o.createdAt);
            return orderDate >= today && o.status === 'DELIVERED';
        });
        const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);

        // Calculate total orders today
        const todayOrderCount = orders.filter(o => {
            const orderDate = new Date(o.createdAt);
            return orderDate >= today;
        }).length;

        // Calculate active orders
        const activeOrders = orders.filter(o =>
            !['DELIVERED', 'CANCELLED'].includes(o.status)
        ).length;

        // Calculate average preparation time (mock for now, would need actual data)
        const avgPrepTime = 22; // minutes

        // Weekly revenue (last 7 days)
        const weeklyRevenue = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);
            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const dayOrders = orders.filter(o => {
                const orderDate = new Date(o.createdAt);
                return orderDate >= date && orderDate < nextDate && o.status === 'DELIVERED';
            });

            const dayRevenue = dayOrders.reduce((sum, order) => sum + order.total, 0);
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

            weeklyRevenue.push({
                day: dayNames[date.getDay()],
                revenue: dayRevenue
            });
        }

        // Orders by hour (last 24 hours)
        const hourlyOrders = [];
        const hours = ['9AM', '12PM', '3PM', '6PM', '9PM'];
        const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

        for (const hour of hours) {
            const hourNum = parseInt(hour);
            const hourOrders = orders.filter(o => {
                const orderDate = new Date(o.createdAt);
                return orderDate >= last24h && orderDate.getHours() === hourNum;
            });

            hourlyOrders.push({
                hour,
                orders: hourOrders.length
            });
        }

        // Popular dishes (fetch order items and count)
        const orderItems = await prisma.orderItem.findMany({
            where: {
                id: {
                    in: orders.flatMap(o => o.itemIds)
                }
            }
        });

        // Count dish frequency
        const dishCounts: Record<string, number> = {};
        orderItems.forEach(item => {
            dishCounts[item.dishId] = (dishCounts[item.dishId] || 0) + item.quantity;
        });

        // Get top 5 dishes
        const topDishIds = Object.entries(dishCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([dishId]) => dishId);

        const popularDishes = await Promise.all(
            topDishIds.map(async (dishId) => {
                const dish = await prisma.dish.findUnique({
                    where: { id: dishId },
                    select: { id: true, name: true, image: true, price: true }
                });
                return {
                    ...dish,
                    orderCount: dishCounts[dishId]
                };
            })
        );

        res.json({
            stats: {
                todayRevenue,
                todayOrders: todayOrderCount,
                activeOrders,
                avgPrepTime
            },
            weeklyRevenue,
            hourlyOrders,
            popularDishes
        });
    } catch (err) {
        console.error('Get kitchen analytics error:', err);
        res.status(500).json({ message: 'Could not fetch analytics', error: err });
    }
}
