import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { Clock, ChefHat } from 'lucide-react';
import { Button } from '../components/ui/button';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export function KitchenDashboardPage() {
  const { orders, updateOrderStatus } = useApp();

  const activeOrders = orders.filter(
    (order) => !['delivered', 'cancelled'].includes(order.status)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'preparing':
        return 'bg-blue-100 text-blue-700';
      case 'ready':
        return 'bg-green-100 text-green-700';
      case 'out-for-delivery':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getNextStatus = (currentStatus: string) => {
    const flow = ['pending', 'preparing', 'ready', 'out-for-delivery', 'delivered'];
    const currentIndex = flow.indexOf(currentStatus);
    return flow[currentIndex + 1] || currentStatus;
  };

  const handleUpdateStatus = (orderId: string, status: any, nextStatus: string) => {
    updateOrderStatus(orderId, status);
    toast.success(`Order marked as ${nextStatus.replace('-', ' ')}`);
  };

  const handleCancelOrder = (orderId: string) => {
    updateOrderStatus(orderId, 'cancelled');
    toast.error('Order cancelled');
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
            className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center"
          >
            <ChefHat className="w-6 h-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-gray-900">Kitchen Dashboard</h1>
            <p className="text-gray-600">Manage incoming orders</p>
          </div>
        </motion.div>

        {activeOrders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-12 text-center shadow-lg"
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
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {activeOrders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-gray-900 mb-1">{order.id}</h3>
                    <p className="text-gray-600 text-sm">{order.customerName}</p>
                  </div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.2 }}
                    className={`px-3 py-1 rounded-full text-sm ${getStatusColor(order.status)}`}
                  >
                    {order.status.replace('-', ' ')}
                  </motion.div>
                </div>

                <div className="space-y-2 mb-4">
                  {order.items.map((item) => (
                    <motion.div
                      key={item.dish.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 + 0.3 }}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-gray-600">
                        {item.quantity}x {item.dish.name}
                      </span>
                      <span className="text-gray-900">
                        ${(item.dish.price * item.quantity).toFixed(2)}
                      </span>
                    </motion.div>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-gray-500 text-sm mb-4 pb-4 border-b">
                  <Clock className="w-4 h-4" />
                  <span>
                    {new Date(order.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="space-y-2">
                  {order.status !== 'out-for-delivery' && (
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        onClick={() => handleUpdateStatus(order.id, getNextStatus(order.status) as any, getNextStatus(order.status))}
                        className="w-full bg-orange-500 hover:bg-orange-600"
                        size="sm"
                      >
                        Mark as {getNextStatus(order.status).replace('-', ' ')}
                      </Button>
                    </motion.div>
                  )}
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={() => handleCancelOrder(order.id)}
                      variant="outline"
                      className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                      size="sm"
                    >
                      Cancel Order
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}