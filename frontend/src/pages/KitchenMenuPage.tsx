import { useParams, useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Star } from 'lucide-react';
import { Header } from '../components/Header';
import { DishCard } from '../components/DishCard';
import { SearchBar } from '../components/SearchBar';
import { Button } from '../components/ui/button';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { motion } from 'framer-motion';
import { kitchenAPI, dishAPI } from '../services/api';
import type { Kitchen, Dish } from '../types';

export function KitchenMenuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [kitchen, setKitchen] = useState<Kitchen | null>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [kitchenData, dishesResponse] = await Promise.all([
          kitchenAPI.getById(id!) as Promise<Kitchen>,
          dishAPI.getByKitchen(id!) as Promise<{ dishes: Dish[] } | Dish[]>
        ]);
        setKitchen(kitchenData);
        setDishes(Array.isArray(dishesResponse) ? dishesResponse : dishesResponse.dishes || []);
      } catch (error) {
        console.error('Error fetching kitchen data:', error);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchData();
    }
  }, [id]);

  const filteredDishes = dishes.filter(dish =>
    dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dish.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!kitchen) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h2 className="text-gray-900 mb-4">Kitchen not found</h2>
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button variant="ghost" onClick={() => navigate('/')} className="mb-6 group">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Kitchens
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="bg-white rounded-2xl overflow-hidden shadow-lg mb-8"
        >
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1 aspect-square md:aspect-auto overflow-hidden">
              <motion.div
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="w-full h-full"
              >
                <ImageWithFallback
                  src={kitchen.image}
                  alt={kitchen.name}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>

            <div className="md:col-span-2 p-6 flex flex-col justify-center">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="inline-block px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-sm mb-3 w-fit"
              >
                {kitchen.cuisine}
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="text-gray-900 mb-3"
              >
                {kitchen.name}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="text-gray-600 mb-4"
              >
                {kitchen.description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex flex-wrap items-center gap-4 text-sm"
              >
                <div className="flex items-center gap-1 text-orange-500">
                  <Star className="w-5 h-5 fill-current" />
                  <span>{kitchen.rating}</span>
                </div>
                <span className="text-gray-300">•</span>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-5 h-5" />
                  <span>{kitchen.deliveryTime}</span>
                </div>
                <span className="text-gray-300">•</span>
                <div className="text-gray-600">
                  Min. order ${kitchen.minimumOrder}
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <SearchBar
            onSearch={setSearchQuery}
            placeholder="Search menu items..."
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <h2 className="text-gray-900 mb-6">Menu ({filteredDishes.length} items)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredDishes.map((dish, index) => (
              <DishCard key={dish.id} dish={dish} index={index} />
            ))}
          </div>

          {filteredDishes.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 text-gray-500"
            >
              No dishes found matching your search
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  );
}