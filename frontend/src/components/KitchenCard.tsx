import { Star, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import type { CloudKitchen } from '../utils/mockData';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion } from 'framer-motion';
import { Button } from './ui/button';

interface KitchenCardProps {
  kitchen: CloudKitchen;
  index?: number;
}

export function KitchenCard({ kitchen, index = 0 }: KitchenCardProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      onClick={() => navigate(`/kitchen/${kitchen.id}/menu`)}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow cursor-pointer"
    >
      <div className="aspect-[16/10] relative overflow-hidden">
        <motion.div
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.4 }}
          className="w-full h-full"
        >
          <ImageWithFallback
            src={kitchen.image}
            alt={kitchen.name}
            className="w-full h-full object-cover"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1 + 0.2 }}
          className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full flex items-center gap-1 shadow-md"
        >
          <Star className="w-4 h-4 fill-orange-500 text-orange-500" />
          <span className="text-sm text-gray-900">{kitchen.rating}</span>
        </motion.div>
      </div>
      
      <div className="p-4">
        <div className="mb-2">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 + 0.3 }}
            className="inline-block px-2 py-1 bg-orange-100 text-orange-600 rounded-full text-xs mb-2"
          >
            {kitchen.cuisine}
          </motion.div>
          <h3 className="text-gray-900">{kitchen.name}</h3>
          <p className="text-gray-500 text-sm line-clamp-2 mt-1">{kitchen.description}</p>
        </div>

        <div className="flex items-center justify-between text-sm pt-3 border-t">
          <div className="flex items-center gap-1 text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{kitchen.deliveryTime}</span>
          </div>
          <div className="text-gray-600">
            Min. ${kitchen.minimumOrder}
          </div>
        </div>

        <motion.div
          whileHover={{ x: 5 }}
          className="mt-3"
        >
          <Button
            size="sm"
            className="w-full bg-orange-500 hover:bg-orange-600 group"
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.stopPropagation();
              navigate(`/kitchen/${kitchen.id}/menu`);
            }}
          >
            View Menu
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}