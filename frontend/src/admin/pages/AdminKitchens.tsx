import { mockCloudKitchens, getDishesByKitchen } from '../../utils/mockData';
import { Star, Clock, Plus, Edit } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import { motion } from 'framer-motion';

export function AdminKitchens() {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-gray-900 mb-2">Cloud Kitchens</h1>
          <p className="text-gray-600">Manage partner kitchens and menus</p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button className="bg-orange-500 hover:bg-orange-600 gap-2">
            <Plus className="w-4 h-4" />
            Add Kitchen
          </Button>
        </motion.div>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockCloudKitchens.map((kitchen, index) => {
          const dishes = getDishesByKitchen(kitchen.id);
          
          return (
            <motion.div
              key={kitchen.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
            >
              <div className="aspect-video relative overflow-hidden">
                <ImageWithFallback
                  src={kitchen.image}
                  alt={kitchen.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full flex items-center gap-1">
                  <Star className="w-4 h-4 fill-orange-500 text-orange-500" />
                  <span className="text-sm text-gray-900">{kitchen.rating}</span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="inline-block px-2 py-1 bg-orange-100 text-orange-600 rounded-full text-xs mb-2">
                      {kitchen.cuisine}
                    </div>
                    <h3 className="text-gray-900">{kitchen.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{kitchen.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{kitchen.deliveryTime}</span>
                  </div>
                  <span>•</span>
                  <span>{dishes.length} dishes</span>
                </div>

                <div className="flex gap-2">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                    <Button variant="outline" className="w-full gap-2">
                      <Edit className="w-4 h-4" />
                      Edit
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                    <Button className="w-full bg-orange-500 hover:bg-orange-600">
                      View Menu
                    </Button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
