"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = updateOrderStatus;
exports.updatePrepTime = updatePrepTime;
const database_1 = require("../config/database");
const zod_1 = require("zod");
const StatusSchema = zod_1.z.object({
    status: zod_1.z.string(), // Only allows: CONFIRMED, PREPARING, READY, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
});
const PrepTimeSchema = zod_1.z.object({
    estimatedDeliveryTime: zod_1.z.string().or(zod_1.z.date()),
});
async function updateOrderStatus(req, res) {
    try {
        const { id } = req.params;
        const { status } = StatusSchema.parse(req.body);
        const order = await database_1.prisma.order.update({ where: { id }, data: { status } });
        res.json(order);
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Could not update order status', error: err });
    }
}
async function updatePrepTime(req, res) {
    try {
        const { id } = req.params;
        const { estimatedDeliveryTime } = PrepTimeSchema.parse(req.body);
        const order = await database_1.prisma.order.update({ where: { id }, data: { estimatedDeliveryTime: new Date(estimatedDeliveryTime) } });
        res.json(order);
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Could not update preparation time', error: err });
    }
}
