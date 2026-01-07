import { Express } from 'express';
import authRoutes from './auth.routes';
import kitchenRoutes from './kitchen.routes';
import dishRoutes from './dish.routes';
import orderRoutes from './order.routes';
import addressRoutes from './address.routes';
import userRoutes from './user.routes';
import reviewRoutes from './review.routes';
import favoriteRoutes from './favorite.routes';
import notificationRoutes from './notification.routes';
import kitchenDashboardRoutes from './kitchenDashboard.routes';
import adminAnalyticsRoutes from './adminAnalytics.routes';
import adminKitchenRoutes from './adminKitchen.routes';
import paymentRoutes from './payment.routes';
import uploadRoutes from './upload.routes';
import emailRoutes from './email.routes';
import analyticsRoutes from './analytics.routes';
import promoCodeRoutes from './promoCode.routes';

export function setupRoutes(app: Express) {
  app.use('/api/auth', authRoutes);
  app.use('/api/kitchens', kitchenRoutes);
  app.use('/api', dishRoutes);
  app.use('/api', orderRoutes); // Order management routes
  app.use('/api', addressRoutes);
  app.use('/api', userRoutes);
  app.use('/api', reviewRoutes);
  app.use('/api', favoriteRoutes);
  app.use('/api', notificationRoutes);
  app.use('/api', kitchenDashboardRoutes);
  app.use('/api', adminAnalyticsRoutes);
  app.use('/api/admin', adminKitchenRoutes); // Admin kitchen approval routes
  app.use('/api', paymentRoutes);
  app.use('/api', uploadRoutes);
  app.use('/api', emailRoutes);
  app.use('/api/analytics', analyticsRoutes); // Kitchen analytics routes
  app.use('/api', promoCodeRoutes); // Promo code validation routes
}


