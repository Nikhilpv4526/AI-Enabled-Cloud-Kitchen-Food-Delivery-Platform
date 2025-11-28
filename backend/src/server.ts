// backend/src/server.ts
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import { setupRoutes } from './routes';
import './config/database';
import { errorHandler } from './middleware/error.middleware';
import { setupOrderSocket } from './socket/orderSocket';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  }
});

app.use(cors());
app.use(helmet());
app.use(express.json());

// All main routes
setupRoutes(app);

// Setup Socket.io events (orders/notifications)
setupOrderSocket(io);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
