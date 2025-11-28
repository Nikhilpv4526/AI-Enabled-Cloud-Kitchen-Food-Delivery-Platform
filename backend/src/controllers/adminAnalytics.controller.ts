import { Request, Response } from 'express';
import { prisma } from '../config/database';

export async function getAdminAnalytics(req: Request, res: Response) {
  try {
    // Dummy fallback in case of missing real data
    const totalRevenue = await prisma.order.aggregate({
      _sum: { total: true }
    });
    const totalOrders = await prisma.order.count();
    const completedOrders = await prisma.order.count({ where: { status: "DELIVERED" }});
    const cancelledOrders = await prisma.order.count({ where: { status: "CANCELLED" }});

    // Top kitchens by order count
    const topKitchens = await prisma.kitchen.findMany({
      take: 5,
      orderBy: { reviewCount: 'desc' }
    });

    // Orders per day (last 7 days)
    const revenueByDay: any[] = [];
    const now = new Date();
    for (let i = 0; i < 7; ++i) {
      const day = new Date(now);
      day.setDate(day.getDate() - i);
      const dateStr = day.toISOString().substring(0, 10);
      const ordersForDay = await prisma.order.findMany({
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
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch analytics', error: err });
  }
}
