import { useParams, useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { Header } from '../components/Header';
import { OrderTimeline } from '../components/OrderTimeline';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { motion } from 'framer-motion';

export function OrderStatusPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders } = useApp();

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h2 className="text-gray-900 mb-4">Order not found</h2>
          <Button onClick={() => navigate('/')} className="bg-orange-500 hover:bg-orange-600">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
      <Header />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Button variant="ghost" onClick={() => navigate('/')} className="mb-6 group">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg mb-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-gray-900 mb-2">Order Status</h1>
              <p className="text-gray-600">Order ID: {order.id}</p>
            </div>
            {order.status === 'delivered' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="bg-green-100 text-green-700 px-4 py-2 rounded-full"
              >
                Completed
              </motion.div>
            )}
          </div>

          <OrderTimeline currentStatus={order.status} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <h2 className="text-gray-900 mb-4">Order Details</h2>

          <div className="space-y-3 mb-6">
            {order.items.map((item, index) => (
              <motion.div
                key={item.dish.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                className="flex justify-between text-gray-600"
              >
                <span>
                  {item.dish.name} x {item.quantity}
                </span>
                <span>${(item.dish.price * item.quantity).toFixed(2)}</span>
              </motion.div>
            ))}
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>$2.99</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-900">Total</span>
              <span className="text-orange-500">
                ${(order.total + 2.99).toFixed(2)}
              </span>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-6 pt-6 border-t"
          >
            <h3 className="text-gray-900 mb-3">Delivery Address</h3>
            <p className="text-gray-600">{order.customerName}</p>
            <p className="text-gray-600">{order.customerPhone}</p>
            <p className="text-gray-600">{order.address}</p>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}