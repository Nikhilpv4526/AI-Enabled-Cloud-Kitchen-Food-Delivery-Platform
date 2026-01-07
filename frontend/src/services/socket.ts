import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class SocketService {
    private socket: Socket | null = null;

    connect() {
        if (!this.socket) {
            this.socket = io(SOCKET_URL, {
                transports: ['websocket'],
                autoConnect: true,
            });

            this.socket.on('connect', () => {
                console.log('✅ Socket connected:', this.socket?.id);
            });

            this.socket.on('disconnect', () => {
                console.log('❌ Socket disconnected');
            });

            this.socket.on('error', (error) => {
                console.error('Socket error:', error);
            });
        }
        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    // Subscribe to order updates
    subscribeToOrder(orderId: string, callback: (data: any) => void) {
        if (!this.socket) this.connect();

        this.socket?.emit('join-order', orderId);
        this.socket?.on(`order-update-${orderId}`, callback);
    }

    // Unsubscribe from order updates
    unsubscribeFromOrder(orderId: string, callback: (data: any) => void) {
        this.socket?.emit('leave-order', orderId);
        this.socket?.off(`order-update-${orderId}`, callback);
    }

    // Get socket instance
    getSocket() {
        return this.socket || this.connect();
    }
}

export const socketService = new SocketService();
