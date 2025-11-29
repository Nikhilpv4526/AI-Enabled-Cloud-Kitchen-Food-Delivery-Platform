/**
 * API Service Layer
 * This file will handle all backend API calls
 * Replace BASE_URL with your actual backend URL
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));

    // If 401, it means token is invalid/expired
    if (response.status === 401) {
      localStorage.removeItem('authToken');
      throw new Error('Session expired. Please login again.');
    }

    // Log full error for debugging
    console.error('API Error Response:', {
      status: response.status,
      statusText: response.statusText,
      error: error
    });

    // If validation error with details, show them
    if (error.errors && Array.isArray(error.errors)) {
      const errorMessages = error.errors.map((e: any) => `${e.field}: ${e.message}`).join(', ');
      throw new Error(`Validation error: ${errorMessages}`);
    }

    throw new Error(error.message || 'API request failed');
  }
  return response.json();
}

// Helper function to get auth token
function getAuthToken(): string | null {
  return localStorage.getItem('authToken');
}

// Helper function to create headers
function createHeaders(includeAuth = true): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
}

// ==================== AUTH ENDPOINTS ====================
export const authAPI = {
  login: async (email: string, password: string, role: string) => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ email, password, role }),
    });
    const data = await handleResponse<{ token: string; user: any }>(response);
    localStorage.setItem('authToken', data.token);
    return data;
  },

  signup: async (name: string, email: string, password: string) => {
    const response = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ name, email, password }),
    });
    const data = await handleResponse<{ token: string; user: any }>(response);
    localStorage.setItem('authToken', data.token);
    return data;
  },

  logout: () => {
    localStorage.removeItem('authToken');
  },

  getCurrentUser: async () => {
    const response = await fetch(`${BASE_URL}/auth/me`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },
};

// ==================== KITCHEN ENDPOINTS ====================
export const kitchenAPI = {
  getAll: async (filters?: { cuisine?: string; search?: string }) => {
    const params = new URLSearchParams(filters as any);
    const response = await fetch(`${BASE_URL}/kitchens?${params}`);
    return handleResponse(response);
  },

  getById: async (id: string) => {
    const response = await fetch(`${BASE_URL}/kitchens/${id}`);
    return handleResponse(response);
  },

  // NEW: Kitchen registration endpoint
  register: async (kitchenData: any) => {
    const response = await fetch(`${BASE_URL}/kitchens/register`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(kitchenData),
    });
    return handleResponse(response);
  },

  create: async (kitchenData: any) => {
    const response = await fetch(`${BASE_URL}/kitchens`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(kitchenData),
    });
    return handleResponse(response);
  },

  update: async (id: string, kitchenData: any) => {
    const response = await fetch(`${BASE_URL}/kitchens/${id}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(kitchenData),
    });
    return handleResponse(response);
  },
};

// ==================== ADMIN ENDPOINTS ====================
export const adminAPI = {
  // Kitchen approval
  getPendingKitchens: async () => {
    const response = await fetch(`${BASE_URL}/admin/kitchens/pending`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  getAllKitchens: async (status?: 'approved' | 'pending') => {
    const params = status ? `?status=${status}` : '';
    const response = await fetch(`${BASE_URL}/admin/kitchens${params}`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  approveKitchen: async (id: string) => {
    const response = await fetch(`${BASE_URL}/admin/kitchens/${id}/approve`, {
      method: 'PATCH',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  rejectKitchen: async (id: string, reason?: string) => {
    const response = await fetch(`${BASE_URL}/admin/kitchens/${id}/reject`, {
      method: 'PATCH',
      headers: createHeaders(),
      body: JSON.stringify({ reason }),
    });
    return handleResponse(response);
  },

  // User management
  getAllUsers: async (role?: 'CUSTOMER' | 'KITCHEN' | 'ADMIN') => {
    const params = role ? `?role=${role}` : '';
    const response = await fetch(`${BASE_URL}/admin/users${params}`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  getUserById: async (id: string) => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },
};

// ==================== DISH ENDPOINTS ====================
export const dishAPI = {
  getByKitchen: async (kitchenId: string) => {
    const response = await fetch(`${BASE_URL}/kitchens/${kitchenId}/dishes`);
    return handleResponse(response);
  },

  getById: async (id: string) => {
    const response = await fetch(`${BASE_URL}/dishes/${id}`);
    return handleResponse(response);
  },

  getAll: async () => {
    const response = await fetch(`${BASE_URL}/dishes`);
    return handleResponse(response);
  },

  create: async (dishData: any) => {
    const response = await fetch(`${BASE_URL}/dishes`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(dishData),
    });
    return handleResponse(response);
  },

  update: async (id: string, dishData: any) => {
    const response = await fetch(`${BASE_URL}/dishes/${id}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(dishData),
    });
    return handleResponse(response);
  },

  delete: async (id: string) => {
    const response = await fetch(`${BASE_URL}/dishes/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // NEW: Toggle dish availability
  toggleAvailability: async (id: string) => {
    const response = await fetch(`${BASE_URL}/dishes/${id}/toggle-availability`, {
      method: 'PATCH',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },
};

// ==================== ORDER ENDPOINTS ====================
export const orderAPI = {
  create: async (orderData: any) => {
    const response = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(orderData),
    });
    return handleResponse(response);
  },

  getById: async (id: string) => {
    const response = await fetch(`${BASE_URL}/orders/${id}`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  getMyOrders: async () => {
    const response = await fetch(`${BASE_URL}/orders/my-orders`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  updateStatus: async (id: string, status: string) => {
    const response = await fetch(`${BASE_URL}/orders/${id}/status`, {
      method: 'PATCH',
      headers: createHeaders(),
      body: JSON.stringify({ status }),
    });
    return handleResponse(response);
  },

  getKitchenOrders: async () => {
    const response = await fetch(`${BASE_URL}/orders/kitchen-orders`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  getAllOrders: async () => {
    const response = await fetch(`${BASE_URL}/orders/all-orders`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },
};

// ==================== REVIEW ENDPOINTS ====================
export const reviewAPI = {
  create: async (reviewData: { dishId?: string; kitchenId?: string; rating: number; comment: string }) => {
    const response = await fetch(`${BASE_URL}/reviews`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(reviewData),
    });
    return handleResponse(response);
  },

  getByDish: async (dishId: string) => {
    const response = await fetch(`${BASE_URL}/reviews/dish/${dishId}`);
    return handleResponse(response);
  },

  getByKitchen: async (kitchenId: string) => {
    const response = await fetch(`${BASE_URL}/reviews/kitchen/${kitchenId}`);
    return handleResponse(response);
  },
};

// ==================== USER ENDPOINTS ====================
export const userAPI = {
  updateProfile: async (profileData: any) => {
    const response = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(profileData),
    });
    return handleResponse(response);
  },

  addAddress: async (addressData: any) => {
    const response = await fetch(`${BASE_URL}/users/addresses`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(addressData),
    });
    return handleResponse(response);
  },

  getAddresses: async () => {
    const response = await fetch(`${BASE_URL}/users/addresses`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // NEW: Update address
  updateAddress: async (id: string, addressData: any) => {
    const response = await fetch(`${BASE_URL}/users/addresses/${id}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(addressData),
    });
    return handleResponse(response);
  },

  deleteAddress: async (id: string) => {
    const response = await fetch(`${BASE_URL}/users/addresses/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  addFavorite: async (dishId: string) => {
    const response = await fetch(`${BASE_URL}/users/favorites`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ dishId }),
    });
    return handleResponse(response);
  },

  removeFavorite: async (dishId: string) => {
    const response = await fetch(`${BASE_URL}/users/favorites/${dishId}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  getFavorites: async () => {
    const response = await fetch(`${BASE_URL}/users/favorites`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },
};

// ==================== PAYMENT ENDPOINTS ====================
export const paymentAPI = {
  createPaymentIntent: async (amount: number, orderId: string) => {
    const response = await fetch(`${BASE_URL}/payments/create-intent`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ amount, orderId }),
    });
    return handleResponse(response);
  },

  confirmPayment: async (paymentIntentId: string) => {
    const response = await fetch(`${BASE_URL}/payments/confirm`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ paymentIntentId }),
    });
    return handleResponse(response);
  },
};

// ==================== PROMO CODE ENDPOINTS ====================
export const promoCodeAPI = {
  validate: async (code: string, orderTotal: number) => {
    const response = await fetch(`${BASE_URL}/promo-codes/validate`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ code, orderTotal }),
    });
    return handleResponse(response);
  },

  // Admin endpoints
  create: async (promoData: any) => {
    const response = await fetch(`${BASE_URL}/admin/promo-codes`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(promoData),
    });
    return handleResponse(response);
  },

  getAll: async () => {
    const response = await fetch(`${BASE_URL}/admin/promo-codes`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  update: async (id: string, promoData: any) => {
    const response = await fetch(`${BASE_URL}/admin/promo-codes/${id}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(promoData),
    });
    return handleResponse(response);
  },

  delete: async (id: string) => {
    const response = await fetch(`${BASE_URL}/admin/promo-codes/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },
};

// ==================== ANALYTICS ENDPOINTS ====================
export const favoritesAPI = {
  add: async (dishId: string) => {
    const response = await fetch(`${BASE_URL}/users/favorites`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ dishId }),
    });
    return handleResponse(response);
  },

  remove: async (dishId: string) => {
    const response = await fetch(`${BASE_URL}/users/favorites/${dishId}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  getAll: async () => {
    const response = await fetch(`${BASE_URL}/users/favorites`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  check: async (dishId: string) => {
    const response = await fetch(`${BASE_URL}/users/favorites/check/${dishId}`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },
};

export const analyticsAPI = {
  getKitchenStats: async () => {
    const response = await fetch(`${BASE_URL}/analytics/kitchen`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  getAdminStats: async () => {
    const response = await fetch(`${BASE_URL}/analytics/admin`, {
      headers: createHeaders(),
    });
    return handleResponse(response);
  },
};

export default {
  auth: authAPI,
  kitchen: kitchenAPI,
  admin: adminAPI,
  dish: dishAPI,
  order: orderAPI,
  review: reviewAPI,
  user: userAPI,
  payment: paymentAPI,
  promoCode: promoCodeAPI,
  favorites: favoritesAPI,
  analytics: analyticsAPI,
};



