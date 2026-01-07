"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupOrderSocket = setupOrderSocket;
function setupOrderSocket(io) {
    io.on('connection', (socket) => {
        socket.on('joinUserRoom', (userId) => {
            socket.join(`user_${userId}`);
        });
        socket.on('joinKitchenRoom', (kitchenId) => {
            socket.join(`kitchen_${kitchenId}`);
        });
        // Example: emit order status update
        socket.on('orderStatusUpdate', ({ userId, orderId, status }) => {
            io.to(`user_${userId}`).emit('orderStatusUpdate', { orderId, status });
        });
        socket.on('sendNotification', ({ userId, notif }) => {
            io.to(`user_${userId}`).emit('notification', notif);
        });
    });
}
