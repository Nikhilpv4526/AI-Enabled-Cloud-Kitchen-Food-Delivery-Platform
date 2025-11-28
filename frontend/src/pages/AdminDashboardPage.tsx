import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { BarChart3, DollarSign, ShoppingBag, Users } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { motion } from 'framer-motion';

export function AdminDashboardPage() {
  const { orders } = useApp();

  const totalRevenue = orders.reduce((sum, order) => sum + order.total + 2.99, 0);
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === 'delivered').length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const stats = [
    { icon: DollarSign, label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, color: 'orange' },
    { icon: ShoppingBag, label: 'Total Orders', value: totalOrders, color: 'blue' },
    { icon: Users, label: 'Completed', value: completedOrders, color: 'green' },
    { icon: BarChart3, label: 'Avg Order Value', value: `$${avgOrderValue.toFixed(2)}`, color: 'purple' },
  ];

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
      case 'delivered':
        return 'bg-green-100 text-green-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-gray-900 mb-6"
        >
          Admin Dashboard
        </motion.h1>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            const bgColorMap: Record<string, string> = {
              orange: 'bg-orange-100',
              blue: 'bg-blue-100',
              green: 'bg-green-100',
              purple: 'bg-purple-100',
            };
            const iconColorMap: Record<string, string> = {
              orange: 'text-orange-500',
              blue: 'text-blue-500',
              green: 'text-green-500',
              purple: 'text-purple-500',
            };

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center gap-4">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: index * 0.1 + 0.2, type: "spring", stiffness: 200 }}
                    className={`w-12 h-12 ${bgColorMap[stat.color]} rounded-full flex items-center justify-center`}
                  >
                    <Icon className={`w-6 h-6 ${iconColorMap[stat.color]}`} />
                  </motion.div>
                  <div>
                    <p className="text-gray-600 text-sm">{stat.label}</p>
                    <motion.p
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 + 0.3 }}
                      className="text-gray-900"
                    >
                      {stat.value}
                    </motion.p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b">
            <h2 className="text-gray-900">Recent Orders</h2>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No orders yet
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order, index) => (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.05 }}
                      className="border-b hover:bg-gray-50 transition-colors"
                    >
                      <TableCell className="text-gray-900">{order.id}</TableCell>
                      <TableCell>
                        <div>
                          <p className="text-gray-900">{order.customerName}</p>
                          <p className="text-gray-500 text-sm">{order.customerPhone}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {order.items.length} items
                      </TableCell>
                      <TableCell className="text-gray-900">
                        ${(order.total + 2.99).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-3 py-1 rounded-full text-sm ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status.replace('-', ' ')}
                        </span>
                      </TableCell>
                      <TableCell className="text-gray-600 text-sm">
                        {new Date(order.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </motion.div>
      </main>
    </div>
  );
}