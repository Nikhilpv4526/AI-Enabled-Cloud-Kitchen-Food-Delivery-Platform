/**
 * TypeScript type definitions for the entire application
 * These interfaces match the backend API schema
 */

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'kitchen' | 'admin';
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Address {
  id: string;
  userId: string;
  label: string; // e.g., 'Home', 'Work'
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
  createdAt: Date;
}

export interface Kitchen {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  image: string;
  coverImage?: string;
  deliveryTime: string;
  minimumOrder: number;
  ownerId: string;
  address: string;
  phone: string;
  email: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  preparationTime: number;
  kitchenId: string;
  isVegetarian?: boolean;
  isVegan?: boolean;
  allergens?: string[];
  ingredients?: string[];
  nutritionInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
  specialInstructions?: string;
}

export interface Order {
  id: string;
  userId: string;
  kitchenId: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out-for-delivery' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: 'card' | 'cash' | 'wallet';
  customerName: string;
  customerPhone: string;
  deliveryAddress: Address;
  estimatedDeliveryTime?: Date;
  actualDeliveryTime?: Date;
  driverInfo?: {
    name: string;
    phone: string;
    vehicleNumber: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  dishId?: string;
  kitchenId?: string;
  rating: number;
  comment: string;
  images?: string[];
  helpful: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'order' | 'promotion' | 'system' | 'review';
  title: string;
  message: string;
  isRead: boolean;
  actionUrl?: string;
  metadata?: any;
  createdAt: Date;
}

export interface PromoCode {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minimumOrder: number;
  maxDiscount?: number;
  expiresAt: Date;
  usageLimit: number;
  usageCount: number;
  isActive: boolean;
}

export interface Analytics {
  totalRevenue: number;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
  averageRating: number;
  topDishes: Array<{ dish: Dish; orderCount: number; revenue: number }>;
  revenueByDay: Array<{ date: string; revenue: number; orders: number }>;
  peakHours: Array<{ hour: number; orders: number }>;
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
