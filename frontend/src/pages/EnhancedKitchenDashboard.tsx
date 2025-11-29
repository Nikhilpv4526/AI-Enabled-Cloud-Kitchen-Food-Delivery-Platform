import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { orderAPI, dishAPI } from '../services/api';
import { DishFormModal } from '../components/kitchen/DishFormModal';
import { DishManagementCard } from '../components/kitchen/DishManagementCard';
import {
  Clock,
  ChefHat,
  DollarSign,
  TrendingUp,
  Package,
  AlertCircle,
  CheckCircle,
  XCircle,
  Plus,
  Search
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export function EnhancedKitchenDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('orders');

  // Menu management state
  const [dishes, setDishes] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<any>(null);
  const [dishToDelete, setDishToDelete] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [kitchenId, setKitchenId] = useState<string>('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      console.log('🔍 Fetching kitchen orders...');
      setLoading(true);
      const response: any = await orderAPI.getKitchenOrders();
      console.log('📦 Kitchen orders response:', response);
      setOrders(response.orders || []);
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  // Fetch dishes for menu management
  const fetchDishes = async () => {
    if (!kitchenId) return;

    try {
      const response: any = await dishAPI.getByKitchen(kitchenId);
      setDishes(response.dishes || []);
    } catch (error) {
      console.error('Error fetching dishes:', error);
      toast.error('Failed to load dishes');
    }
  };

  // Load dishes when kitchen ID is available or tab changes to menu
  useEffect(() => {
    if (selectedTab === 'menu' && kitchenId) {
      fetchDishes();
    }
  }, [selectedTab, kitchenId]);

  // Get kitchen ID from orders (temporary solution)
  useEffect(() => {
    if (orders.length > 0 && !kitchenId) {
      const firstOrder = orders[0];
      if (firstOrder.kitchen?.id) {
        setKitchenId(firstOrder.kitchen.id);
      }
    }
  }, [orders]);

  const handleAddDish = () => {
    setSelectedDish(null);
    setIsModalOpen(true);
  };

  const handleEditDish = (dish: any) => {
    setSelectedDish(dish);
    setIsModalOpen(true);
  };

  const handleDeleteDish = (dish: any) => {
    setDishToDelete(dish);
  };

  const confirmDelete = async () => {
    if (!dishToDelete) return;

    try {
      await dishAPI.delete(dishToDelete.id);
      toast.success('Dish deleted successfully!');
      setDishToDelete(null);
      fetchDishes();
    } catch (error: any) {
      console.error('Error deleting dish:', error);
      toast.error(error.message || 'Failed to delete dish');
    }
  };

  const handleModalSuccess = () => {
    fetchDishes();
  };

  // Filter dishes based on search
  const filteredDishes = dishes.filter(dish =>
    dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dish.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeOrders = orders.filter(
    (order) => !['DELIVERED', 'CANCELLED'].includes(order.status)
  );

  const today = new Date().toDateString();

  const todayRevenue = orders
    .filter(o => {
      const orderDate = new Date(o.createdAt).toDateString();
      return o.status === 'DELIVERED' && orderDate === today;
    })
    .reduce((sum, order) => sum + order.total, 0);

  const todayOrders = orders.filter(o => {
    const orderDate = new Date(o.createdAt).toDateString();
    return today === orderDate;
  }).length;

  // Calculate real analytics data
  const calculateWeeklyRevenue = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weekData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayName = days[date.getDay()];

      const dayRevenue = orders
        .filter(o => {
          const orderDate = new Date(o.createdAt);
          return orderDate.toDateString() === date.toDateString() && o.status === 'DELIVERED';
        })
        .reduce((sum, order) => sum + order.total, 0);

      weekData.push({ day: dayName, revenue: dayRevenue });
    }
    return weekData;
  };

  const calculatePeakHours = () => {
    const hourBuckets: Record<string, number> = {
      '9AM': 0,
      '12PM': 0,
      '3PM': 0,
      '6PM': 0,
      '9PM': 0,
    };

    orders.forEach(order => {
      const hour = new Date(order.createdAt).getHours();
      if (hour >= 9 && hour < 12) hourBuckets['9AM']++;
      else if (hour >= 12 && hour < 15) hourBuckets['12PM']++;
      else if (hour >= 15 && hour < 18) hourBuckets['3PM']++;
      else if (hour >= 18 && hour < 21) hourBuckets['6PM']++;
      else if (hour >= 21 || hour < 3) hourBuckets['9PM']++;
    });

    return Object.entries(hourBuckets).map(([hour, orders]) => ({ hour, orders }));
  };

  const calculatePopularDishes = () => {
    const dishCounts: Record<string, { name: string; count: number; revenue: number }> = {};

    orders.forEach(order => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item: any) => {
          const dishId = item.dishId || item.dish?.id;
          const dishName = item.dish?.name || 'Unknown Dish';
          const quantity = item.quantity || 1;
          const price = item.price || item.dish?.price || 0;

          if (!dishCounts[dishId]) {
            dishCounts[dishId] = { name: dishName, count: 0, revenue: 0 };
          }
          dishCounts[dishId].count += quantity;
          dishCounts[dishId].revenue += price * quantity;
        });
      }
    });

    return Object.values(dishCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  const revenueData = calculateWeeklyRevenue();
  const ordersByHour = calculatePeakHours();
  const popularDishes = calculatePopularDishes();

  const stats = [
    {
      icon: DollarSign,
      label: "Today's Revenue",
      value: `$${todayRevenue.toFixed(2)}`,
      change: '+12.5%',
      color: 'from-green-500 to-emerald-600'
    },
    {
      icon: Package,
      label: 'Active Orders',
      value: activeOrders.length,
      change: '+3',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: CheckCircle,
      label: "Today's Orders",
      value: todayOrders,
      change: '+8.2%',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: TrendingUp,
      label: 'Avg Prep Time',
      value: '22 min',
      change: '-2 min',
      color: 'from-orange-500 to-orange-600'
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'preparing': return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'ready': return 'bg-green-100 text-green-700 border-green-300';
      case 'out-for-delivery': return 'bg-purple-100 text-purple-700 border-purple-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getNextStatus = (currentStatus: string) => {
    // Match backend's valid status transitions
    const validTransitions: Record<string, string> = {
      'PENDING': 'CONFIRMED',
      'CONFIRMED': 'PREPARING',
      'PREPARING': 'READY',
      'READY': 'OUT_FOR_DELIVERY',
      'OUT_FOR_DELIVERY': 'DELIVERED'
    };
    return validTransitions[currentStatus.toUpperCase()] || currentStatus;
  };

  const handleUpdateStatus = async (orderId: string, nextStatus: string) => {
    try {
      await orderAPI.updateStatus(orderId, nextStatus);
      toast.success(`Order marked as ${nextStatus.replace(/_/g, ' ').toLowerCase()}`);
      fetchOrders(); // Refresh orders
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to update order status';
      console.error('Update status error:', error);
      toast.error(errorMessage);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await orderAPI.updateStatus(orderId, 'CANCELLED');
      toast.success('Order cancelled');
      fetchOrders(); // Refresh orders
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to cancel order';
      console.error('Cancel order error:', error);
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-6"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg"
          >
            <ChefHat className="w-6 h-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-gray-900">Kitchen Dashboard</h1>
            <p className="text-gray-600">Manage your orders and performance</p>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm px-2 py-1 rounded-full bg-green-100 text-green-700">
                    {stat.change}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                <p className="text-gray-900 text-2xl">{stat.value}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="orders">Active Orders</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="menu">Menu Management</TabsTrigger>
          </TabsList>

          {/* Active Orders Tab */}
          <TabsContent value="orders">
            {activeOrders.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl p-12 text-center shadow-sm"
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                >
                  <ChefHat className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                </motion.div>
                <h2 className="text-gray-900 mb-2">No Active Orders</h2>
                <p className="text-gray-600">New orders will appear here</p>
              </motion.div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeOrders.map((order, index) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all border-2 border-transparent hover:border-orange-200"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-gray-900 mb-1">Order #{order.id.slice(-8)}</h3>
                        <p className="text-sm text-gray-600">{order.customer?.name || 'Customer'}</p>
                        <p className="text-xs text-gray-500">{order.customer?.phone || ''}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs border ${getStatusColor(order.status)}`}>
                        {order.status.replace('-', ' ').replace('_', ' ').toUpperCase()}
                      </div>
                    </div>

                    <div className="space-y-2 mb-4 max-h-32 overflow-y-auto">
                      {order.items && order.items.length > 0 ? (
                        order.items.map((item: any, idx: number) => (
                          <div key={idx} className="flex justify-between text-sm bg-gray-50 p-2 rounded-lg">
                            <span className="text-gray-700">
                              <span className="inline-block w-6 h-6 bg-orange-100 text-orange-600 rounded-full text-center leading-6 mr-2">
                                {item.quantity}
                              </span>
                              {item.dish?.name || 'Item'}
                            </span>
                            <span className="text-gray-900">
                              ${((item.price || 0) * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500">No items</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-sm mb-4 pb-4 border-t pt-4">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span>
                          {new Date(order.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div className="text-orange-600">
                        Total: ${(order.total + 2.99).toFixed(2)}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.status !== 'OUT_FOR_DELIVERY' && order.status !== 'DELIVERED' && (
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            onClick={() => handleUpdateStatus(order.id, getNextStatus(order.status))}
                            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                            size="sm"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Mark as {getNextStatus(order.status).replace('_', ' ')}
                          </Button>
                        </motion.div>
                      )}
                      {/* Only allow cancellation for PENDING, CONFIRMED, or PREPARING orders */}
                      {['PENDING', 'CONFIRMED', 'PREPARING'].includes(order.status) && (
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            onClick={() => handleCancelOrder(order.id)}
                            variant="outline"
                            className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            size="sm"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Cancel Order
                          </Button>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl p-6 shadow-sm"
              >
                <h2 className="text-gray-900 mb-6">Weekly Revenue</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#f97316"
                      strokeWidth={3}
                      dot={{ fill: '#f97316', r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl p-6 shadow-sm"
              >
                <h2 className="text-gray-900 mb-6">Peak Hours</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ordersByHour}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="hour" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="orders" fill="#f97316" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Popular Dishes Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl p-6 shadow-sm mt-6"
            >
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Popular Dishes</h3>
              {popularDishes.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No dish data available yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Dish Name</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Orders</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {popularDishes.map((dish, index) => (
                        <tr key={index} className="border-b last:border-0 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-semibold">
                                {index + 1}
                              </span>
                              <span className="font-medium text-gray-900">{dish.name}</span>
                            </div>
                          </td>
                          <td className="text-right py-3 px-4 text-gray-700">{dish.count}</td>
                          <td className="text-right py-3 px-4 font-semibold text-green-600">
                            ${dish.revenue.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          </TabsContent>

          {/* Menu Management Tab */}
          <TabsContent value="menu">
            <div className="space-y-6">
              {/* Header with Search and Add Button */}
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search dishes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleAddDish}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add New Dish
                </Button>
              </div>

              {/* Dishes Grid */}
              {filteredDishes.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-2xl p-12 text-center shadow-sm"
                >
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h2 className="text-gray-900 mb-2">
                    {searchQuery ? 'No dishes found' : 'No dishes yet'}
                  </h2>
                  <p className="text-gray-600 mb-6">
                    {searchQuery
                      ? 'Try adjusting your search query'
                      : 'Start building your menu by adding your first dish'}
                  </p>
                  {!searchQuery && (
                    <Button
                      onClick={handleAddDish}
                      className="bg-orange-500 hover:bg-orange-600"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Add Your First Dish
                    </Button>
                  )}
                </motion.div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDishes.map((dish) => (
                    <DishManagementCard
                      key={dish.id}
                      dish={dish}
                      onEdit={handleEditDish}
                      onDelete={handleDeleteDish}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Delete Confirmation Dialog */}
            {dishToDelete && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Delete Dish</h3>
                      <p className="text-sm text-gray-600">This action cannot be undone</p>
                    </div>
                  </div>
                  <p className="text-gray-700 mb-6">
                    Are you sure you want to delete <strong>{dishToDelete.name}</strong>?
                  </p>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setDishToDelete(null)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={confirmDelete}
                      className="flex-1 bg-red-600 hover:bg-red-700"
                    >
                      Delete
                    </Button>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Dish Form Modal */}
            <DishFormModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onSuccess={handleModalSuccess}
              dish={selectedDish}
              kitchenId={kitchenId}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div >
  );
}
