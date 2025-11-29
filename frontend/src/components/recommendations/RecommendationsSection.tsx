import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { getRecommendations } from '../../utils/recommendations';
import { orderAPI, dishAPI } from '../../services/api';

export function RecommendationsSection() {
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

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
                setRecommendations(recs);
            } else {
                // Use mock data for demo when database is unavailable
                const mockRecommendations = [
                    {
                        dish: {
                            id: '1',
                            name: 'Butter Chicken',
                            category: 'Indian',
                            price: 12.99,
                            rating: 4.8,
                            image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400'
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
                            image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400'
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
                            image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400'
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
                            image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400'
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
                            image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400'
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
                            image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400'
                        },
                        reason: 'Light & fresh',
                        score: 85
                    }
                ];
                setRecommendations(mockRecommendations);
            }
        } catch (error) {
            console.error('Error loading recommendations:', error);
            setRecommendations([]);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="py-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-64"></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-48 bg-gray-200 rounded-xl"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (recommendations.length === 0) {
        return null;
    }

    return (
        <section className="py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 mb-6"
            >
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
                    <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Recommended for You</h2>
                    <p className="text-sm text-gray-600">Personalized picks based on your taste</p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map(({ dish, reason, score }, index) => (
                    <motion.div
                        key={dish.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow group cursor-pointer"
                    >
                        <div className="relative h-48 overflow-hidden">
                            <img
                                src={dish.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
                                alt={dish.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                            <div className="absolute top-3 right-3">
                                <div className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                    {reason}
                                </div>
                            </div>
                        </div>

                        <div className="p-4">
                            <h3 className="font-semibold text-gray-900 mb-1">{dish.name}</h3>
                            <p className="text-sm text-gray-600 mb-2">{dish.category}</p>
                            <div className="flex items-center justify-between">
                                <span className="text-lg font-bold text-orange-500">${dish.price}</span>
                                <div className="flex items-center gap-1 text-yellow-500">
                                    <span className="text-sm">⭐</span>
                                    <span className="text-sm font-medium">{dish.rating}</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
