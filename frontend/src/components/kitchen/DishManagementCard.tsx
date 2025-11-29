import { Edit, Trash2, Clock, DollarSign } from 'lucide-react';
import { Button } from '../ui/button';
import { motion } from 'framer-motion';
import { ImageWithFallback } from '../figma/ImageWithFallback';

interface DishManagementCardProps {
    dish: any;
    onEdit: (dish: any) => void;
    onDelete: (dish: any) => void;
}

export function DishManagementCard({ dish, onEdit, onDelete }: DishManagementCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden"
        >
            {/* Image */}
            <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover"
                />
                {!dish.isAvailable && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="text-white font-semibold px-4 py-2 bg-red-500 rounded-full">
                            Unavailable
                        </span>
                    </div>
                )}
                <div className="absolute top-3 right-3">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-gray-700">
                        {dish.category}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                    {dish.name}
                </h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {dish.description}
                </p>

                {/* Meta Info */}
                <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <span className="font-semibold text-gray-900">${dish.price.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-orange-600" />
                        <span>{dish.preparationTime} min</span>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <Button
                        onClick={() => onEdit(dish)}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                    >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                    </Button>
                    <Button
                        onClick={() => onDelete(dish)}
                        variant="outline"
                        size="sm"
                        className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                    </Button>
                </div>
            </div>
        </motion.div>
    );
}
