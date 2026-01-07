import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { favoritesAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export function FavoritesPage() {
    const [favorites, setFavorites] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useApp();
    const navigate = useNavigate();

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        try {
            setLoading(true);
            const response: any = await favoritesAPI.getAll();
            setFavorites(response.favorites || []);
        } catch (error) {
            console.error('Error fetching favorites:', error);
            toast.error('Failed to load favorites');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveFavorite = async (dishId: string) => {
        try {
            await favoritesAPI.remove(dishId);
            setFavorites(prev => prev.filter(dish => dish.id !== dishId));
            toast.success('Removed from favorites');
        } catch (error) {
            console.error('Error removing favorite:', error);
            toast.error('Failed to remove favorite');
        }
    };

    const handleAddToCart = (dish: any) => {
        addToCart(dish);
        toast.success(`${dish.name} added to cart!`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
            <Header />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Page Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 mb-6"
                >
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg"
                    >
                        <Heart className="w-6 h-6 text-white fill-current" />
                    </motion.div>
                    <div>
                        <h1 className="text-gray-900">My Favorites</h1>
                        <p className="text-gray-600">Your saved dishes for quick ordering</p>
                    </div>
                </motion.div>

                {/* Favorites Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                    </div>
                ) : favorites.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl p-12 text-center shadow-sm"
                    >
                        <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-gray-900 mb-2">No favorites yet</h2>
                        <p className="text-gray-600 mb-6">
                            Start adding dishes to your favorites for quick access!
                        </p>
                        <Button
                            onClick={() => navigate('/')}
                            className="bg-orange-500 hover:bg-orange-600"
                        >
                            Browse Dishes
                        </Button>
                    </motion.div>
                ) : (
                    <>
                        <div className="mb-4 text-sm text-gray-600">
                            {favorites.length} favorite{favorites.length !== 1 ? 's' : ''}
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {favorites.map((dish, index) => (
                                <motion.div
                                    key={dish.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ y: -5 }}
                                    className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden group"
                                >
                                    {/* Image */}
                                    <div className="relative h-48 overflow-hidden">
                                        <ImageWithFallback
                                            src={dish.image}
                                            alt={dish.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                        />
                                        <div className="absolute top-3 right-3">
                                            <button
                                                onClick={() => handleRemoveFavorite(dish.id)}
                                                className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-colors shadow-lg"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                        {dish.kitchen && (
                                            <div className="absolute bottom-3 left-3">
                                                <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-gray-700">
                                                    {dish.kitchen.name}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="p-4">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                                            {dish.name}
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                            {dish.description}
                                        </p>

                                        {/* Price and Category */}
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-xl font-bold text-orange-600">
                                                ${(dish.price || 0).toFixed(2)}
                                            </span>
                                            <span className="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                                                {dish.category}
                                            </span>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex gap-2">
                                            <Button
                                                onClick={() => handleAddToCart(dish)}
                                                className="flex-1 bg-orange-500 hover:bg-orange-600"
                                                size="sm"
                                            >
                                                <ShoppingCart className="w-4 h-4 mr-2" />
                                                Add to Cart
                                            </Button>
                                            <Button
                                                onClick={() => navigate(`/dish/${dish.id}`)}
                                                variant="outline"
                                                size="sm"
                                            >
                                                View
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
