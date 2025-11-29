import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { adminAPI, orderAPI, analyticsAPI } from '../services/api';
import {
    Users,
    ShoppingBag,
    DollarSign,
    TrendingUp,
    ChefHat,
    CheckCircle,
    XCircle,
    Clock,
    Eye,
    Search,
    Filter,
    BarChart3,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';

export function AdminDashboard() {
    const [selectedTab, setSelectedTab] = useState('overview');
    const [loading, setLoading] = useState(true);

    // Kitchen approval state
    const [pendingKitchens, setPendingKitchens] = useState<any[]>([]);
    const [approvedKitchens, setApprovedKitchens] = useState<any[]>([]);

    // Order management state
    const [allOrders, setAllOrders] = useState<any[]>([]);
    const [orderFilter, setOrderFilter] = useState('all');

    // Analytics state
    const [stats, setStats] = useState<any>(null);

    // User management state
    const [users, setUsers] = useState<any[]>([]);
    const [userFilter, setUserFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [pendingRes, approvedRes, ordersRes, statsRes] = await Promise.all([
                adminAPI.getPendingKitchens(),
                adminAPI.getAllKitchens('approved'),
                orderAPI.getAllOrders(),
                analyticsAPI.getAdminStats(),
            ]);

            setPendingKitchens((pendingRes as any).kitchens || []);
            setApprovedKitchens((approvedRes as any).kitchens || []);
            setAllOrders((ordersRes as any).orders || []);
            setStats(statsRes);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleApproveKitchen = async (kitchenId: string, kitchenName: string) => {
        try {
            await adminAPI.approveKitchen(kitchenId);
            toast.success(`${kitchenName} approved successfully!`);
            fetchDashboardData();
        } catch (error) {
            toast.error('Failed to approve kitchen');
        }
    };

    const handleRejectKitchen = async (kitchenId: string, kitchenName: string) => {
        try {
            await adminAPI.rejectKitchen(kitchenId, 'Does not meet quality standards');
            toast.error(`${kitchenName} rejected`);
            fetchDashboardData();
        } catch (error) {
            toast.error('Failed to reject kitchen');
        }
    };

    // Calculate statistics
    const totalRevenue = allOrders
        .filter(o => o.status === 'DELIVERED')
        .reduce((sum, order) => sum + order.total, 0);

    const todayOrders = allOrders.filter(o => {
        const today = new Date().toDateString();
        const orderDate = new Date(o.createdAt).toDateString();
        return today === orderDate;
    }).length;

    const totalCustomers = users.filter(u => u.role === 'CUSTOMER').length;
    const totalKitchens = approvedKitchens.length;

    const overviewStats = [
        {
            icon: DollarSign,
            label: 'Total Revenue',
            value: `$${totalRevenue.toFixed(2)}`,
            change: '+12.5%',
            color: 'from-green-500 to-emerald-600',
        },
        {
            icon: ShoppingBag,
            label: 'Total Orders',
            value: allOrders.length,
            change: `+${todayOrders} today`,
            color: 'from-blue-500 to-blue-600',
        },
        {
            icon: ChefHat,
            label: 'Active Kitchens',
            value: totalKitchens,
            change: `${pendingKitchens.length} pending`,
            color: 'from-orange-500 to-orange-600',
        },
        {
            icon: Users,
            label: 'Total Users',
            value: totalCustomers + totalKitchens,
            change: '+8.2%',
            color: 'from-purple-500 to-purple-600',
        },
    ];

    // Mock data for charts
    const revenueData = [
        { month: 'Jan', revenue: 4200 },
        { month: 'Feb', revenue: 3800 },
        { month: 'Mar', revenue: 5600 },
        { month: 'Apr', revenue: 4900 },
        { month: 'May', revenue: 7200 },
        { month: 'Jun', revenue: 8500 },
    ];

    const orderStatusData = [
        { name: 'Delivered', value: allOrders.filter(o => o.status === 'DELIVERED').length, color: '#10b981' },
        { name: 'Preparing', value: allOrders.filter(o => o.status === 'PREPARING').length, color: '#3b82f6' },
        { name: 'Pending', value: allOrders.filter(o => o.status === 'PENDING').length, color: '#f59e0b' },
        { name: 'Cancelled', value: allOrders.filter(o => o.status === 'CANCELLED').length, color: '#ef4444' },
    ];

    const filteredOrders = allOrders.filter(order => {
        if (orderFilter === 'all') return true;
        return order.status === orderFilter.toUpperCase();
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-7xl mx-auto px-4 py-16 text-center">
                    <p className="text-gray-500">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
            <Header />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 mb-6"
                >
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                        className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg"
                    >
                        <BarChart3 className="w-6 h-6 text-white" />
                    </motion.div>
                    <div>
                        <h1 className="text-gray-900">Admin Dashboard</h1>
                        <p className="text-gray-600">Manage your platform</p>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {overviewStats.map((stat, index) => {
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
                    <TabsList className="grid w-full grid-cols-4 mb-6">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="kitchens">
                            Kitchens {pendingKitchens.length > 0 && (
                                <span className="ml-2 px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full">
                                    {pendingKitchens.length}
                                </span>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="orders">Orders</TabsTrigger>
                        <TabsTrigger value="users">Users</TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview">
                        <div className="grid lg:grid-cols-2 gap-6">
                            {/* Revenue Chart */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white rounded-2xl p-6 shadow-sm"
                            >
                                <h2 className="text-gray-900 mb-6">Revenue Trend</h2>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={revenueData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis dataKey="month" stroke="#9ca3af" />
                                        <YAxis stroke="#9ca3af" />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#fff',
                                                border: '1px solid #e5e7eb',
                                                borderRadius: '8px',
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

                            {/* Order Status Distribution */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white rounded-2xl p-6 shadow-sm"
                            >
                                <h2 className="text-gray-900 mb-6">Order Status Distribution</h2>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={orderStatusData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                                            outerRadius={100}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {orderStatusData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </motion.div>
                        </div>
                    </TabsContent>

                    {/* Kitchen Approval Tab */}
                    <TabsContent value="kitchens">
                        <div className="space-y-6">
                            {/* Pending Kitchens */}
                            <div>
                                <h2 className="text-gray-900 mb-4">Pending Approvals ({pendingKitchens.length})</h2>
                                {pendingKitchens.length === 0 ? (
                                    <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                                        <p className="text-gray-600">No pending kitchen approvals</p>
                                    </div>
                                ) : (
                                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {pendingKitchens.map((kitchen, index) => (
                                            <motion.div
                                                key={kitchen.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all"
                                            >
                                                <div className="flex items-start justify-between mb-4">
                                                    <div>
                                                        <h3 className="text-gray-900 mb-1">{kitchen.name}</h3>
                                                        <p className="text-sm text-gray-600">{kitchen.cuisine}</p>
                                                    </div>
                                                    <span className="px-3 py-1 rounded-full text-xs bg-yellow-100 text-yellow-700 border border-yellow-300">
                                                        Pending
                                                    </span>
                                                </div>

                                                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                                    {kitchen.description}
                                                </p>

                                                <div className="text-sm text-gray-500 mb-4">
                                                    <p>📧 {kitchen.email}</p>
                                                    <p>📞 {kitchen.phone}</p>
                                                    <p>📍 {kitchen.address}</p>
                                                </div>

                                                <div className="space-y-2">
                                                    <Button
                                                        onClick={() => handleApproveKitchen(kitchen.id, kitchen.name)}
                                                        className="w-full bg-green-500 hover:bg-green-600"
                                                        size="sm"
                                                    >
                                                        <CheckCircle className="w-4 h-4 mr-2" />
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        onClick={() => handleRejectKitchen(kitchen.id, kitchen.name)}
                                                        variant="outline"
                                                        className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                                        size="sm"
                                                    >
                                                        <XCircle className="w-4 h-4 mr-2" />
                                                        Reject
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Approved Kitchens */}
                            <div>
                                <h2 className="text-gray-900 mb-4">Approved Kitchens ({approvedKitchens.length})</h2>
                                <div className="bg-white rounded-2xl p-6 shadow-sm">
                                    <div className="space-y-3">
                                        {approvedKitchens.slice(0, 10).map((kitchen) => (
                                            <div
                                                key={kitchen.id}
                                                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                                        <ChefHat className="w-6 h-6 text-green-600" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-gray-900">{kitchen.name}</h3>
                                                        <p className="text-sm text-gray-600">{kitchen.cuisine}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-sm text-gray-600">
                                                        ⭐ {kitchen.rating || '4.5'}
                                                    </span>
                                                    <span className={`px-3 py-1 rounded-full text-xs ${kitchen.isActive
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {kitchen.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Orders Tab */}
                    <TabsContent value="orders">
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            {/* Filter */}
                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex-1">
                                    <Input
                                        placeholder="Search orders..."
                                        className="max-w-md"
                                    />
                                </div>
                                <select
                                    value={orderFilter}
                                    onChange={(e) => setOrderFilter(e.target.value)}
                                    className="px-4 py-2 border rounded-lg"
                                >
                                    <option value="all">All Orders</option>
                                    <option value="pending">Pending</option>
                                    <option value="confirmed">Confirmed</option>
                                    <option value="preparing">Preparing</option>
                                    <option value="ready">Ready</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>

                            {/* Orders Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Order ID</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Customer</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Kitchen</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Total</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Status</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredOrders.slice(0, 20).map((order) => (
                                            <tr key={order.id} className="border-b hover:bg-gray-50">
                                                <td className="py-3 px-4 text-sm text-gray-900">
                                                    #{order.id.slice(-8)}
                                                </td>
                                                <td className="py-3 px-4 text-sm text-gray-900">
                                                    {order.customer?.name || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4 text-sm text-gray-600">
                                                    {order.kitchen?.name || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4 text-sm text-gray-900">
                                                    ${order.total.toFixed(2)}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs ${order.status === 'DELIVERED'
                                                        ? 'bg-green-100 text-green-700'
                                                        : order.status === 'CANCELLED'
                                                            ? 'bg-red-100 text-red-700'
                                                            : order.status === 'PREPARING'
                                                                ? 'bg-blue-100 text-blue-700'
                                                                : 'bg-yellow-100 text-yellow-700'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-sm text-gray-600">
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Users Tab */}
                    <TabsContent value="users">
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-gray-900 mb-4">User Management</h2>
                            <p className="text-gray-600 mb-6">
                                User management features coming soon. This will include user details, activity tracking, and account management.
                            </p>
                            <div className="grid md:grid-cols-3 gap-4">
                                <div className="p-6 bg-blue-50 rounded-xl">
                                    <Users className="w-8 h-8 text-blue-600 mb-2" />
                                    <p className="text-2xl text-gray-900 mb-1">{totalCustomers}</p>
                                    <p className="text-sm text-gray-600">Total Customers</p>
                                </div>
                                <div className="p-6 bg-orange-50 rounded-xl">
                                    <ChefHat className="w-8 h-8 text-orange-600 mb-2" />
                                    <p className="text-2xl text-gray-900 mb-1">{totalKitchens}</p>
                                    <p className="text-sm text-gray-600">Kitchen Owners</p>
                                </div>
                                <div className="p-6 bg-purple-50 rounded-xl">
                                    <BarChart3 className="w-8 h-8 text-purple-600 mb-2" />
                                    <p className="text-2xl text-gray-900 mb-1">1</p>
                                    <p className="text-sm text-gray-600">Administrators</p>
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </main>
        </div>
    );
}
