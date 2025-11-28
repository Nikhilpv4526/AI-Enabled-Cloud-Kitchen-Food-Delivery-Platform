import { Server, Socket } from 'socket.io';

export function setupOrderSocket(io: Server) {
  io.on('connection', (socket: Socket) => {
    socket.on('joinUserRoom', (userId: string) => {
      socket.join(`user_${userId}`);
    });
    socket.on('joinKitchenRoom', (kitchenId: string) => {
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
