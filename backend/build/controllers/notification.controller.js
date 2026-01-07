"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNotifications = getNotifications;
exports.markAsRead = markAsRead;
exports.createNotification = createNotification;
const database_1 = require("../config/database");
const zod_1 = require("zod");
const NotificationSchema = zod_1.z.object({
    userId: zod_1.z.string(),
    type: zod_1.z.string(),
    title: zod_1.z.string(),
    message: zod_1.z.string(),
    actionUrl: zod_1.z.string().optional(),
    metadata: zod_1.z.any().optional(),
});
async function getNotifications(req, res) {
    try {
        const userId = req.user?.userId;
        if (!userId)
            return res.status(401).json({ message: 'Unauthorized' });
        const notifications = await database_1.prisma.notification.findMany({
            where: { userId }, orderBy: { createdAt: 'desc' }
        });
        res.json(notifications);
    }
    catch (err) {
        res.status(500).json({ message: 'Could not fetch notifications', error: err });
    }
}
async function markAsRead(req, res) {
    try {
        const { id } = req.params;
        await database_1.prisma.notification.update({
            where: { id },
            data: { isRead: true },
        });
        res.status(204).end();
    }
    catch (err) {
        res.status(500).json({ message: 'Could not update notification', error: err });
    }
}
async function createNotification(req, res) {
    try {
        const data = NotificationSchema.parse(req.body);
        const notification = await database_1.prisma.notification.create({ data });
        res.status(201).json(notification);
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Could not create notification', error: err });
    }
}
