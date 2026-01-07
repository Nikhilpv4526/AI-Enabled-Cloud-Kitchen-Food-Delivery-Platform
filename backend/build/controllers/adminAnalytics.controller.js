"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdminAnalytics = getAdminAnalytics;
const database_1 = require("../config/database");
async function getAdminAnalytics(req, res) {
    try {
        // Dummy fallback in case of missing real data
        const totalRevenue = await database_1.prisma.order.aggregate({
            _sum: { total: true }
        });
        const totalOrders = await database_1.prisma.order.count();
        const completedOrders = await database_1.prisma.order.count({ where: { status: "DELIVERED" } });
        const cancelledOrders = await database_1.prisma.order.count({ where: { status: "CANCELLED" } });
        // Top kitchens by order count
        const topKitchens = await database_1.prisma.kitchen.findMany({
            take: 5,
            orderBy: { reviewCount: 'desc' }
        });
        // Orders per day (last 7 days)
        const revenueByDay = [];
        const now = new Date();
        for (let i = 0; i < 7; ++i) {
            const day = new Date(now);
            day.setDate(day.getDate() - i);
            const dateStr = day.toISOString().substring(0, 10);
            const ordersForDay = await database_1.prisma.order.findMany({
                where: {
                    createdAt: {
                        gte: new Date(`${dateStr}T00:00:00.000Z`),
                        lte: new Date(`${dateStr}T23:59:59.999Z`)
                    }
                }
            });
            revenueByDay.push({
                date: dateStr,
                revenue: ordersForDay.reduce((sum, o) => sum + o.total, 0),
                orders: ordersForDay.length
            });
        }
        res.json({
            totalRevenue: totalRevenue._sum.total || 0,
            totalOrders,
            completedOrders,
            cancelledOrders,
            topKitchens,
            revenueByDay: revenueByDay.reverse()
        });
    }
    catch (err) {
        res.status(500).json({ message: 'Could not fetch analytics', error: err });
    }
}
