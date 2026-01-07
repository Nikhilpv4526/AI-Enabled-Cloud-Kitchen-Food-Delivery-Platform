import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { authAPI, orderAPI } from '../services/api';
export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  image: string;
  category: string;
  preparationTime: number;
  kitchenId: string;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'out-for-delivery' | 'delivered' | 'cancelled';
  customerName: string;
  customerPhone: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}

interface AppContextType {
  cart: CartItem[];
  addToCart: (dish: Dish) => void;
  removeFromCart: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  clearCart: () => void;
  orders: Order[];
  createOrder: (orderData: {
    kitchenId: string;
    addressId: string;
    items: { dishId: string; quantity: number; specialInstructions?: string }[];
    paymentMethod: 'card' | 'cash' | 'wallet';
    specialInstructions?: string;
  }) => Promise<Order>;
  fetchOrders: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  currentUser: { name: string; email: string; role: 'customer' | 'kitchen' | 'admin' } | null;
  login: (email: string, password: string, role?: 'customer' | 'kitchen' | 'admin') => Promise<{ name: string; email: string; role: 'customer' | 'kitchen' | 'admin' }>;
  signup: (name: string, email: string, password: string) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentUser, setCurrentUser] = useState<AppContextType['currentUser']>(null);

  const addToCart = (dish: Dish) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.dish.id === dish.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.dish.id === dish.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { dish, quantity: 1 }];
    });
  };

  const removeFromCart = (dishId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.dish.id !== dishId));
  };

  const updateQuantity = (dishId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(dishId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.dish.id === dishId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const createOrder = async (orderData: {
    kitchenId: string;
    addressId: string;
    items: { dishId: string; quantity: number; specialInstructions?: string }[];
    paymentMethod: 'card' | 'cash' | 'wallet';
    specialInstructions?: string;
  }) => {
    try {
      const response: any = await orderAPI.create(orderData);

      // Add the new order to local state
      const newOrder: Order = {
        id: response.order.id,
        items: cart, // Keep cart items for display
        total: response.order.total,
        status: response.order.status.toLowerCase() as Order['status'],
        customerName: currentUser?.name || '',
        customerPhone: response.order.customerPhone,
        address: '', // Will be populated from address lookup
        createdAt: new Date(response.order.createdAt),
        updatedAt: new Date(response.order.updatedAt),
      };

      setOrders((prev) => [newOrder, ...prev]);
      clearCart();
      return newOrder;
    } catch (error: any) {
      console.error('Create order error:', error);
      throw new Error(error.message || 'Failed to create order');
    }
  };

  const fetchOrders = async () => {
    try {
      const response: any = await orderAPI.getMyOrders();
      // Transform backend orders to match frontend Order type
      const transformedOrders: Order[] = response.orders.map((order: any) => ({
        id: order.id,
        items: [], // Items would need to be fetched separately or included in response
        total: order.total,
        status: order.status.toLowerCase() as Order['status'],
        customerName: currentUser?.name || '',
        customerPhone: order.customerPhone,
        address: order.address?.street || '',
        createdAt: new Date(order.createdAt),
        updatedAt: new Date(order.updatedAt),
      }));
      setOrders(transformedOrders);
    } catch (error) {
      console.error('Fetch orders error:', error);
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      await orderAPI.updateStatus(orderId, status.toUpperCase());
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status, updatedAt: new Date() }
            : order
        )
      );
    } catch (error) {
      console.error('Update order status error:', error);
      throw error;
    }
  };

  const login = async (
    email: string,
    password: string,
    role: 'customer' | 'kitchen' | 'admin' = 'customer'
  ) => {
    try {
      const response = await authAPI.login(email, password, role);

      // CRITICAL: Save the JWT token to localStorage
      if (response.token) {
        localStorage.setItem('token', response.token);
        console.log('✅ Token saved to localStorage');
      }

      // Save user from backend response
      const userData = {
        name: response.user.name,
        email: response.user.email,
        role: response.user.role?.toLowerCase() as 'customer' | 'kitchen' | 'admin',
      };

      setCurrentUser(userData);
      return userData; // Return user data for immediate use
    } catch (err: any) {
      throw new Error(err.message || 'Login failed');
    }
  };


  const signup = async (name: string, email: string, password: string) => {
    try {
      const response = await authAPI.signup(name, email, password);

      // Save token to localStorage
      if (response.token) {
        localStorage.setItem('token', response.token);
        console.log('✅ Token saved to localStorage after signup');
      }

      setCurrentUser({
        name: response.user.name,
        email: response.user.email,
        role: response.user.role?.toLowerCase() as 'customer' | 'kitchen' | 'admin',
      });
    } catch (err: any) {
      throw new Error(err.message || 'Signup failed');
    }
  };


  const logout = () => {
    // Clear token from localStorage
    localStorage.removeItem('token');
    console.log('✅ Token removed from localStorage');

    setCurrentUser(null);
    setCart([]);
    setOrders([]);
  };

  return (
    <AppContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        orders,
        createOrder,
        fetchOrders,
        updateOrderStatus,
        currentUser,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}