import { Package, Clock, Eye, RefreshCw } from 'lucide-react';
import { Button } from '../ui/button';
import { motion } from 'framer-motion';

interface OrderCardProps {
    order: any;
    onViewDetails: (order: any) => void;
    onReorder: (order: any) => void;
}

export function OrderCard({ order, onViewDetails, onReorder }: OrderCardProps) {
    const getStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'DELIVERED':
                return 'bg-green-100 text-green-700 border-green-200';
            case 'CANCELLED':
                return 'bg-red-100 text-red-700 border-red-200';
            case 'OUT_FOR_DELIVERY':
                return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'PREPARING':
                return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'CONFIRMED':
                return 'bg-orange-100 text-orange-700 border-orange-200';
            default:
                return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const itemCount = order.items?.length || 0;
    const firstItems = order.items?.slice(0, 2) || [];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all p-6 border border-gray-100"
        >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Package className="w-5 h-5 text-orange-600" />
                        <h3 className="font-semibold text-gray-900">
                            {order.kitchen?.name || 'Unknown Kitchen'}
                        </h3>
                    </div>
                    <p className="text-sm text-gray-600">Order #{order.id.slice(-8)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                    {order.status.replace('_', ' ')}
                </span>
            </div>

            {/* Items Preview */}
            <div className="mb-4">
                <div className="space-y-2">
                    {firstItems.map((item: any, index: number) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                            <span className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-semibold">
                                {item.quantity}×
                            </span>
                            <span className="text-gray-700">{item.dish?.name || 'Unknown Dish'}</span>
                        </div>
                    ))}
                    {itemCount > 2 && (
                        <p className="text-sm text-gray-500 pl-8">
                            +{itemCount - 2} more item{itemCount - 2 > 1 ? 's' : ''}
                        </p>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t">
                <div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(order.createdAt)}</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">${order.total.toFixed(2)}</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewDetails(order)}
                    >
                        <Eye className="w-4 h-4 mr-2" />
                        Details
                    </Button>
                    {order.status === 'DELIVERED' && (
                        <Button
                            size="sm"
                            onClick={() => onReorder(order)}
                            className="bg-orange-500 hover:bg-orange-600"
                        >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Reorder
                        </Button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
