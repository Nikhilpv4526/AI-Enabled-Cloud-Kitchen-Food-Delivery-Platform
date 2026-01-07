import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Icon } from 'leaflet';
import { Header } from '../components/Header';
import { socketService } from '../services/socket';
import { orderAPI } from '../services/api';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Clock, Phone, CheckCircle, Package, Truck } from 'lucide-react';
import { Button } from '../components/ui/button';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in react-leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});

interface OrderLocation {
    lat: number;
    lng: number;
    timestamp: Date;
}

interface OrderStatus {
    status: string;
    timestamp: Date;
    message: string;
}

interface OrderItem {
    dishId: string;
    name: string;
    quantity: number;
    price: number;
}

interface OrderAddress {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}

interface Order {
    _id: string;
    userId: string;
    items: OrderItem[];
    totalAmount: number;
    status: string;
    deliveryAddress: OrderAddress;
    paymentMethod: string;
    statusHistory?: OrderStatus[];
    driverLocation?: OrderLocation;
    estimatedDeliveryTime?: string;
    driverName?: string;
    driverPhone?: string;
    createdAt: string;
    updatedAt: string;
}

export function OrderTrackingPage() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState<any>(null);
    const [driverLocation, setDriverLocation] = useState<OrderLocation | null>(null);
    const [loading, setLoading] = useState(true);
    const [statusHistory, setStatusHistory] = useState<OrderStatus[]>([]);

    // Customer location (mock - in production, get from order address)
    const customerLocation = { lat: 40.7128, lng: -74.0060 };

    useEffect(() => {
        if (!orderId) return;

        // Fetch initial order data
        async function fetchOrder() {
            try {
                const data = await orderAPI.getById(orderId!);
                setOrder(data);
                setStatusHistory(data.statusHistory || []);

                // Set initial driver location if available
                if (data.driverLocation) {
                    setDriverLocation(data.driverLocation);
                }
            } catch (error) {
                console.error('Error fetching order:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchOrder();

        // Subscribe to real-time updates
        const handleOrderUpdate = (data: any) => {
            console.log('Order update received:', data);
            setOrder((prev: any) => ({ ...prev, ...data }));

            if (data.driverLocation) {
                setDriverLocation(data.driverLocation);
            }

            if (data.status) {
                setStatusHistory((prev) => [
                    ...prev,
                    {
                        status: data.status,
                        timestamp: new Date(),
                        message: data.message || `Order ${data.status.toLowerCase()}`,
                    },
                ]);
            }
        };

        socketService.subscribeToOrder(orderId, handleOrderUpdate);

        return () => {
            socketService.unsubscribeFromOrder(orderId, handleOrderUpdate);
        };
    }, [orderId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-7xl mx-auto px-4 py-16 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading order details...</p>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-7xl mx-auto px-4 py-16 text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h2>
                    <Button onClick={() => navigate('/orders')} className="bg-orange-500 hover:bg-orange-600">
                        View All Orders
                    </Button>
                </div>
            </div>
        );
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Clock className="w-5 h-5" />;
            case 'CONFIRMED':
                return <CheckCircle className="w-5 h-5" />;
            case 'PREPARING':
                return <Package className="w-5 h-5" />;
            case 'OUT_FOR_DELIVERY':
                return <Truck className="w-5 h-5" />;
            case 'DELIVERED':
                return <CheckCircle className="w-5 h-5" />;
            default:
                return <Clock className="w-5 h-5" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800';
            case 'CONFIRMED':
                return 'bg-blue-100 text-blue-800';
            case 'PREPARING':
                return 'bg-purple-100 text-purple-800';
            case 'OUT_FOR_DELIVERY':
                return 'bg-orange-100 text-orange-800';
            case 'DELIVERED':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
            <Header />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Back Button */}
                <Button variant="ghost" onClick={() => navigate('/orders')} className="mb-6">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Orders
                </Button>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Map Section */}
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-2xl shadow-lg overflow-hidden"
                        >
                            <div className="p-4 bg-gradient-to-r from-orange-500 to-red-500">
                                <h2 className="text-white font-semibold flex items-center gap-2">
                                    <MapPin className="w-5 h-5" />
                                    Live Tracking
                                </h2>
                            </div>

                            <div className="h-96">
                                <MapContainer
                                    center={driverLocation || customerLocation}
                                    zoom={13}
                                    style={{ height: '100%', width: '100%' }}
                                >
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />

                                    {/* Customer Location */}
                                    <Marker position={[customerLocation.lat, customerLocation.lng]}>
                                        <Popup>Your Location</Popup>
                                    </Marker>

                                    {/* Driver Location */}
                                    {driverLocation && (
                                        <>
                                            <Marker position={[driverLocation.lat, driverLocation.lng]}>
                                                <Popup>Driver Location</Popup>
                                            </Marker>

                                            {/* Route Line */}
                                            <Polyline
                                                positions={[
                                                    [driverLocation.lat, driverLocation.lng],
                                                    [customerLocation.lat, customerLocation.lng],
                                                ]}
                                                color="orange"
                                                weight={3}
                                                opacity={0.7}
                                            />
                                        </>
                                    )}
                                </MapContainer>
                            </div>
                        </motion.div>
                    </div>

                    {/* Order Details Sidebar */}
                    <div className="space-y-6">
                        {/* Order Status */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white rounded-2xl shadow-lg p-6"
                        >
                            <h3 className="font-semibold text-gray-900 mb-4">Order Status</h3>

                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${getStatusColor(order.status)} mb-4`}>
                                {getStatusIcon(order.status)}
                                <span className="font-medium">{order.status.replace('_', ' ')}</span>
                            </div>

                            {order.estimatedDeliveryTime && (
                                <div className="flex items-center gap-2 text-gray-600 mb-2">
                                    <Clock className="w-4 h-4" />
                                    <span className="text-sm">
                                        Est. Delivery: {new Date(order.estimatedDeliveryTime).toLocaleTimeString()}
                                    </span>
                                </div>
                            )}

                            {order.driverName && (
                                <div className="mt-4 pt-4 border-t">
                                    <p className="text-sm text-gray-600 mb-1">Driver</p>
                                    <p className="font-medium text-gray-900">{order.driverName}</p>
                                    {order.driverPhone && (
                                        <a
                                            href={`tel:${order.driverPhone}`}
                                            className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 mt-2"
                                        >
                                            <Phone className="w-4 h-4" />
                                            <span className="text-sm">{order.driverPhone}</span>
                                        </a>
                                    )}
                                </div>
                            )}
                        </motion.div>

                        {/* Status History */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white rounded-2xl shadow-lg p-6"
                        >
                            <h3 className="font-semibold text-gray-900 mb-4">Status History</h3>

                            <div className="space-y-4">
                                {statusHistory.map((status, index) => (
                                    <div key={index} className="flex gap-3">
                                        <div className={`flex-shrink-0 w-8 h-8 rounded-full ${getStatusColor(status.status)} flex items-center justify-center`}>
                                            {getStatusIcon(status.status)}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{status.message}</p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(status.timestamp).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main>
        </div>
    );
}
