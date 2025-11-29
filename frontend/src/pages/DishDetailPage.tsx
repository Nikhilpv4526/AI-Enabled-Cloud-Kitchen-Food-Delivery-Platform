import { useParams, useNavigate } from 'react-router';
import { Star, Clock, Plus, Minus, ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { FavoriteButton } from '../components/favorites/FavoriteButton';
import { ReviewForm } from '../components/reviews/ReviewForm';
import { ReviewsList } from '../components/reviews/ReviewsList';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { dishAPI } from '../services/api';

export function DishDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [dish, setDish] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchDish();
    }
  }, [id]);

  const fetchDish = async () => {
    try {
      setLoading(true);
      const response: any = await dishAPI.getById(id!);
      setDish(response.dish || response);
    } catch (error) {
      console.error('Error fetching dish:', error);
      toast.error('Failed to load dish');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h2 className="text-gray-900 mb-4">Dish not found</h2>
          <Button onClick={() => navigate('/')} className="bg-orange-500 hover:bg-orange-600">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(dish);
    }
    toast.success(`${quantity}x ${dish.name} added to cart!`);
    navigate('/cart');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl overflow-hidden shadow-lg mb-8"
        >
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            <div className="aspect-[4/3] md:aspect-auto overflow-hidden relative">
              <motion.div
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                whileHover={{ scale: 1.05 }}
                className="w-full h-full"
              >
                <ImageWithFallback
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <div className="absolute top-4 right-4">
                <FavoriteButton dishId={dish.id} size="lg" />
              </div>
            </div>

            <div className="p-6 lg:p-8 flex flex-col">
              <div className="flex-1">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="inline-block px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-sm mb-4"
                >
                  {dish.category}
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-900 mb-4"
                >
                  {dish.name}
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center gap-4 mb-6"
                >
                  <div className="flex items-center gap-1 text-orange-500">
                    <Star className="w-5 h-5 fill-current" />
                    <span>{dish.rating} Rating</span>
                  </div>
                  <span className="text-gray-300">•</span>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-5 h-5" />
                    <span>{dish.preparationTime} mins</span>
                  </div>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="text-gray-600 mb-6"
                >
                  {dish.description}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="mb-8"
                >
                  <h3 className="text-gray-900 mb-2">Preparation Details</h3>
                  <p className="text-gray-600">
                    Fresh ingredients prepared by our expert chefs. All dishes are made to order
                    ensuring maximum freshness and quality.
                  </p>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="border-t pt-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-gray-600 text-sm mb-1">Total Price</p>
                    <motion.p
                      key={quantity}
                      initial={{ scale: 1.2, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-orange-500"
                    >
                      ${(dish.price * quantity).toFixed(2)}
                    </motion.p>
                  </div>

                  <div className="flex items-center gap-3 bg-gray-100 rounded-full px-4 py-2">
                    <motion.button
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="text-orange-500 hover:text-orange-600"
                    >
                      <Minus className="w-5 h-5" />
                    </motion.button>
                    <motion.span
                      key={quantity}
                      initial={{ scale: 1.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-gray-900 w-8 text-center"
                    >
                      {quantity}
                    </motion.span>
                    <motion.button
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setQuantity(quantity + 1)}
                      className="text-orange-500 hover:text-orange-600"
                    >
                      <Plus className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    onClick={handleAddToCart}
                    className="w-full bg-orange-500 hover:bg-orange-600"
                  >
                    Add to Cart
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Reviews Section */}
        <div className="grid md:grid-cols-2 gap-8">
          <ReviewForm dishId={dish.id} onSuccess={fetchDish} />
          <ReviewsList dishId={dish.id} />
        </div>
      </main>
    </div>
  );
}