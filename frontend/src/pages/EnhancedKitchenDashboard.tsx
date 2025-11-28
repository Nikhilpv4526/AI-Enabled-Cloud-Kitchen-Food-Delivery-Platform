import { useState } from 'react';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { 
  Clock, 
  ChefHat, 
  DollarSign, 
  TrendingUp, 
  Package, 
  Users,
  Calendar,
  AlertCircle,
  CheckCircle,
  XCircle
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
  const { orders, updateOrderStatus } = useApp();
  const [selectedTab, setSelectedTab] = useState('orders');

  const activeOrders = orders.filter(
    (order) => !['delivered', 'cancelled'].includes(order.status)
  );

  const todayRevenue = orders
    .filter(o => o.status === 'delivered')
    .reduce((sum, order) => sum + order.total, 0);

  const todayOrders = orders.filter(o => {
    const today = new Date().toDateString();
    const orderDate = new Date(o.createdAt).toDateString();
    return today === orderDate;
  }).length;

  // Mock data for charts
  const revenueData = [
    { day: 'Mon', revenue: 420 },
    { day: 'Tue', revenue: 380 },
    { day: 'Wed', revenue: 560 },
    { day: 'Thu', revenue: 490 },
    { day: 'Fri', revenue: 720 },
    { day: 'Sat', revenue: 850 },
    { day: 'Sun', revenue: 680 },
  ];

  const ordersByHour = [
    { hour: '9AM', orders: 5 },
    { hour: '12PM', orders: 18 },
    { hour: '3PM', orders: 8 },
    { hour: '6PM', orders: 24 },
    { hour: '9PM', orders: 15 },
  ];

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
    const flow = ['pending', 'preparing', 'ready', 'out-for-delivery', 'delivered'];
    const currentIndex = flow.indexOf(currentStatus);
    return flow[currentIndex + 1] || currentStatus;
  };

  const handleUpdateStatus = (orderId: string, status: any, nextStatus: string) => {
    updateOrderStatus(orderId, status);
    toast.success(`Order ${orderId} marked as ${nextStatus.replace('-', ' ')}`);
  };

  const handleCancelOrder = (orderId: string) => {
    updateOrderStatus(orderId, 'cancelled');
    toast.error(`Order ${orderId} cancelled`);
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
                        <h3 className="text-gray-900 mb-1">{order.id}</h3>
                        <p className="text-sm text-gray-600">{order.customerName}</p>
                        <p className="text-xs text-gray-500">{order.customerPhone}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs border ${getStatusColor(order.status)}`}>
                        {order.status.replace('-', ' ').toUpperCase()}
                      </div>
                    </div>

                    <div className="space-y-2 mb-4 max-h-32 overflow-y-auto">
                      {order.items.map((item) => (
                        <div key={item.dish.id} className="flex justify-between text-sm bg-gray-50 p-2 rounded-lg">
                          <span className="text-gray-700">
                            <span className="inline-block w-6 h-6 bg-orange-100 text-orange-600 rounded-full text-center leading-6 mr-2">
                              {item.quantity}
                            </span>
                            {item.dish.name}
                          </span>
                          <span className="text-gray-900">
                            ${(item.dish.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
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
                      {order.status !== 'out-for-delivery' && (
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            onClick={() => handleUpdateStatus(order.id, getNextStatus(order.status) as any, getNextStatus(order.status))}
                            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                            size="sm"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Mark as {getNextStatus(order.status).replace('-', ' ')}
                          </Button>
                        </motion.div>
                      )}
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
          </TabsContent>

          {/* Menu Management Tab */}
          <TabsContent value="menu">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-8 shadow-sm text-center"
            >
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-gray-900 mb-2">Menu Management</h2>
              <p className="text-gray-600 mb-6">
                Add, edit, or remove menu items. Manage inventory and pricing.
              </p>
              <Button className="bg-orange-500 hover:bg-orange-600">
                Manage Menu Items
              </Button>
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
