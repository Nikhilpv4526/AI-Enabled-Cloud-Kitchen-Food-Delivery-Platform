import { X, Package, MapPin, CreditCard, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { motion, AnimatePresence } from 'framer-motion';

interface OrderDetailsModalProps {
    order: any;
    isOpen: boolean;
    onClose: () => void;
}

export function OrderDetailsModal({ order, isOpen, onClose }: OrderDetailsModalProps) {
    if (!isOpen || !order) return null;

    const getStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'DELIVERED':
                return 'bg-green-100 text-green-700';
            case 'CANCELLED':
                return 'bg-red-100 text-red-700';
            case 'OUT_FOR_DELIVERY':
                return 'bg-purple-100 text-purple-700';
            case 'PREPARING':
                return 'bg-blue-100 text-blue-700';
            case 'CONFIRMED':
                return 'bg-orange-100 text-orange-700';
            default:
                return 'bg-yellow-100 text-yellow-700';
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
                            <p className="text-sm text-gray-600">Order #{order.id.slice(-8)}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                        {/* Status */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Status</p>
                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                                    {order.status.replace('_', ' ')}
                                </span>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-600">Order Date</p>
                                <p className="font-medium text-gray-900">{formatDate(order.createdAt)}</p>
                            </div>
                        </div>

                        {/* Kitchen Info */}
                        {order.kitchen && (
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex items-center gap-3">
                                    <Package className="w-5 h-5 text-orange-600" />
                                    <div>
                                        <p className="text-sm text-gray-600">Kitchen</p>
                                        <p className="font-semibold text-gray-900">{order.kitchen.name}</p>
                                        {order.kitchen.cuisine && (
                                            <p className="text-sm text-gray-600">{order.kitchen.cuisine}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Items */}
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-3">Order Items</h3>
                            <div className="space-y-3">
                                {order.items && order.items.length > 0 ? (
                                    order.items.map((item: any, index: number) => (
                                        <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                                            <div className="flex items-center gap-3">
                                                {item.dish?.image && (
                                                    <img
                                                        src={item.dish.image}
                                                        alt={item.dish.name}
                                                        className="w-12 h-12 rounded-lg object-cover"
                                                    />
                                                )}
                                                <div>
                                                    <p className="font-medium text-gray-900">{item.dish?.name || 'Unknown Dish'}</p>
                                                    <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                                                </div>
                                            </div>
                                            <p className="font-semibold text-gray-900">
                                                ${((item.price || item.dish?.price || 0) * item.quantity).toFixed(2)}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-600 text-center py-4">No items found</p>
                                )}
                            </div>
                        </div>

                        {/* Delivery Address */}
                        {order.address && (
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-5 h-5 text-orange-600 mt-0.5" />
                                    <div>
                                        <p className="text-sm text-gray-600">Delivery Address</p>
                                        <p className="font-medium text-gray-900">
                                            {order.address.street}, {order.address.city}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {order.address.state} {order.address.zipCode}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Payment Info */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <CreditCard className="w-5 h-5 text-orange-600 mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-sm text-gray-600">Payment Method</p>
                                    <p className="font-medium text-gray-900 capitalize">
                                        {order.paymentMethod || 'Not specified'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="border-t pt-4">
                            <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
                            <div className="space-y-2">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>${order.subtotal?.toFixed(2) || order.total?.toFixed(2)}</span>
                                </div>
                                {order.deliveryFee && (
                                    <div className="flex justify-between text-gray-600">
                                        <span>Delivery Fee</span>
                                        <span>${order.deliveryFee.toFixed(2)}</span>
                                    </div>
                                )}
                                {order.discount && order.discount > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Discount</span>
                                        <span>-${order.discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
                                    <span>Total</span>
                                    <span>${order.total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Special Instructions */}
                        {order.specialInstructions && (
                            <div className="bg-yellow-50 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
                                    <div>
                                        <p className="text-sm text-gray-600">Special Instructions</p>
                                        <p className="text-gray-900">{order.specialInstructions}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="sticky bottom-0 bg-white border-t px-6 py-4">
                        <Button
                            onClick={onClose}
                            className="w-full bg-orange-500 hover:bg-orange-600"
                        >
                            Close
                        </Button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
