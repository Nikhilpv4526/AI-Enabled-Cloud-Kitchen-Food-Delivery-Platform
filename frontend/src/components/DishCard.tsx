import { Star, Plus, Clock } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import type { Dish } from '../context/AppContext';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { FavoriteButton } from './favorites/FavoriteButton';

interface DishCardProps {
  dish: Dish;
  index?: number;
}

export function DishCard({ dish, index = 0 }: DishCardProps) {
  const { addToCart } = useApp();
  const navigate = useNavigate();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(dish);
    toast.success(`${dish.name} added to cart!`, {
      duration: 2000,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      onClick={() => navigate(`/dish/${dish.id}`)}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow cursor-pointer"
    >
      <div className="aspect-[4/3] relative overflow-hidden">
        <motion.div
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full"
        >
          <ImageWithFallback
            src={dish.image}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Favorite Button */}
        <div className="absolute top-2 right-2 z-10" onClick={(e) => e.stopPropagation()}>
          <FavoriteButton dishId={dish.id} />
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-gray-900 line-clamp-1">{dish.name}</h3>
            <p className="text-gray-500 text-sm line-clamp-2 mt-1">{dish.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1 text-orange-500">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm">{dish.rating}</span>
          </div>
          <span className="text-gray-300">•</span>
          <div className="flex items-center gap-1 text-gray-500">
            <Clock className="w-4 h-4" />
            <span className="text-sm">{dish.preparationTime} min</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-orange-500">${dish.price.toFixed(2)}</span>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
            <Button
              size="sm"
              onClick={handleAddToCart}
              className="bg-orange-500 hover:bg-orange-600 rounded-full"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}