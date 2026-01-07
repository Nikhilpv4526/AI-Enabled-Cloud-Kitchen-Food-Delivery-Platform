import { useState, useEffect } from 'react';
import { Sparkles, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { getRecommendations } from '../../utils/recommendations';
import { orderAPI, dishAPI } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export function RecommendationsSection() {
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useApp();
    const navigate = useNavigate();

    useEffect(() => {
        loadRecommendations();
    }, []);

    const loadRecommendations = async () => {
        try {
            setLoading(true);

            // Try to fetch real data
            const [ordersResponse, dishesResponse]: any = await Promise.all([
                orderAPI.getMyOrders().catch(() => null),
                dishAPI.getAll().catch(() => null)
            ]);

            if (ordersResponse && dishesResponse) {
                const userOrders = ordersResponse.orders || [];
                const allDishes = dishesResponse.dishes || [];
                const recs = getRecommendations(userOrders, allDishes, 6);

                // If we have recommendations from real data, use them
                if (recs.length > 0) {
                    setRecommendations(recs);
                    setLoading(false);
                    return;
                }
            }

            // Always show mock data for demo/visibility
            const mockRecommendations = [
                {
                    dish: {
                        id: '1',
                        name: 'Butter Chicken',
                        category: 'Indian',
                        price: 12.99,
                        rating: 4.8,
                        image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400',
                        preparationTime: 25
                    },
                    reason: 'You love Indian',
                    score: 95
                },
                {
                    dish: {
                        id: '2',
                        name: 'Margherita Pizza',
                        category: 'Italian',
                        price: 10.99,
                        rating: 4.7,
                        image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
                        preparationTime: 20
                    },
                    reason: 'Highly rated',
                    score: 90
                },
                {
                    dish: {
                        id: '3',
                        name: 'Pad Thai',
                        category: 'Thai',
                        price: 11.99,
                        rating: 4.6,
                        image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400',
                        preparationTime: 30
                    },
                    reason: 'Popular choice',
                    score: 88
                },
                {
                    dish: {
                        id: '4',
                        name: 'Sushi Platter',
                        category: 'Japanese',
                        price: 18.99,
                        rating: 4.9,
                        image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
                        preparationTime: 15
                    },
                    reason: 'Recommended for you',
                    score: 92
                },
                {
                    dish: {
                        id: '5',
                        name: 'Chicken Biryani',
                        category: 'Indian',
                        price: 13.99,
                        rating: 4.8,
                        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
                        preparationTime: 35
                    },
                    reason: 'You love Indian',
                    score: 94
                },
                {
                    dish: {
                        id: '6',
                        name: 'Caesar Salad',
                        category: 'American',
                        price: 8.99,
                        rating: 4.5,
                        image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
                        preparationTime: 10
                    },
                    reason: 'Light & fresh',
                    score: 85
                }
            ];
            setRecommendations(mockRecommendations);
        } catch (error) {
            console.error('Error loading recommendations:', error);
            setRecommendations([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (dish: any, e: React.MouseEvent) => {
        e.stopPropagation();
        addToCart(dish);
        toast.success(`${dish.name} added to cart!`, {
            duration: 2000,
        });
    };

    if (loading) {
        return (
            <div className="py-6">
                <div className="animate-pulse space-y-3">
                    <div className="h-6 bg-gray-200 rounded w-48"></div>
                    <div className="flex gap-4 overflow-hidden">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-32 w-64 bg-gray-200 rounded-xl flex-shrink-0"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <section className="py-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between mb-4"
            >
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                        <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">AI Recommendations</h2>
                        <p className="text-xs text-gray-600">Personalized picks for you</p>
                    </div>
                </div>
            </motion.div>

            {/* Horizontal Scrolling Container */}
            <div className="relative -mx-4 px-4">
                <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory">
                    {recommendations.map(({ dish, reason }, index) => (
                        <motion.div
                            key={dish.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => navigate(`/dish/${dish.id}`)}
                            className="flex-shrink-0 w-72 bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all group cursor-pointer snap-start"
                        >
                            <div className="flex gap-3 p-3">
                                {/* Image */}
                                <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden">
                                    <img
                                        src={dish.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
                                        alt={dish.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                    />
                                    <div className="absolute top-1 right-1">
                                        <div className="bg-purple-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                            {reason}
                                        </div>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="flex-1 flex flex-col justify-between min-w-0">
                                    <div>
                                        <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">{dish.name}</h3>
                                        <p className="text-xs text-gray-600 mb-1">{dish.category}</p>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-sm font-bold text-orange-500">${dish.price?.toFixed(2) || '0.00'}</span>
                                            <div className="flex items-center gap-0.5 text-yellow-500">
                                                <span className="text-xs">⭐</span>
                                                <span className="text-xs font-medium">{dish.rating}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Add to Cart Button */}
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={(e) => handleAddToCart(dish, e)}
                                    >
                                        <Button
                                            size="sm"
                                            className="w-full bg-orange-500 hover:bg-orange-600 text-xs h-7"
                                        >
                                            <Plus className="w-3 h-3 mr-1" />
                                            Add to Cart
                                        </Button>
                                    </motion.div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <style>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </section>
    );
}
