import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { authAPI } from '../services/api';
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
  createOrder: (customerInfo: { name: string; phone: string; address: string }) => Order;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  currentUser: { name: string; email: string; role: 'customer' | 'kitchen' | 'admin' } | null;
  login: (email: string, password: string, role?: 'customer' | 'kitchen' | 'admin') => void;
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

  const createOrder = (customerInfo: { name: string; phone: string; address: string }) => {
    const total = cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      items: [...cart],
      total,
      status: 'pending',
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      address: customerInfo.address,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, status, updatedAt: new Date() }
          : order
      )
    );
  };

  const login = async (
    email: string,
    password: string,
    role: 'customer' | 'kitchen' | 'admin' = 'customer'
  ) => {
    try {
      const response = await authAPI.login(email, password, role);
  
      // Save user from backend response
      setCurrentUser({
        name: response.user.name,
        email: response.user.email,
        role: response.user.role?.toLowerCase() as 'customer' | 'kitchen' | 'admin',
      });
    } catch (err: any) {
      throw new Error(err.message || 'Login failed');
    }
  };
  

  const signup = async (name: string, email: string, password: string) => {
    try {
      const response = await authAPI.signup(name, email, password);
  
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
    setCurrentUser(null);
    setCart([]);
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