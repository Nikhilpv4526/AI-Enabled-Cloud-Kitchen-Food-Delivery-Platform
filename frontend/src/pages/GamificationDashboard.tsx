import { useState, useEffect } from 'react';
import { Trophy, Star, Flame, TrendingUp, Gift, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { orderAPI } from '../services/api';
import {
    calculateLoyaltyPoints,
    getCurrentLevel,
    getNextLevel,
    calculateStreak,
    checkBadges,
    LOYALTY_LEVELS,
    type UserStats
} from '../utils/gamification';

export function GamificationDashboard() {
    const [stats, setStats] = useState<UserStats>({
        totalOrders: 0,
        totalSpent: 0,
        uniqueKitchens: new Set<string>(),
        orderDates: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            setLoading(true);
            const response: any = await orderAPI.getMyOrders();
            const orders = response.orders || [];

            const uniqueKitchens = new Set<string>(orders.map((o: any) => o.kitchenId as string));
            const totalSpent = orders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
            const orderDates = orders.map((o: any) => new Date(o.createdAt));

            setStats({
                totalOrders: orders.length,
                totalSpent,
                uniqueKitchens,
                orderDates
            });
        } catch (error) {
            console.error('Error loading stats:', error);
            // Use mock data for demo
            setStats({
                totalOrders: 15,
                totalSpent: 3500,
                uniqueKitchens: new Set(['1', '2', '3', '4', '5', '6']),
                orderDates: [new Date(), new Date(Date.now() - 86400000), new Date(Date.now() - 172800000)]
            });
        } finally {
            setLoading(false);
        }
    };

    const currentLevel = getCurrentLevel(calculateLoyaltyPoints(stats.totalSpent, 'Bronze'));
    const nextLevel = getNextLevel(calculateLoyaltyPoints(stats.totalSpent, currentLevel.name));
    const points = calculateLoyaltyPoints(stats.totalSpent, currentLevel.name);
    const streak = calculateStreak(stats.orderDates);
    const badges = checkBadges(stats);
    const earnedBadges = badges.filter((b: any) => b.earned);

    const progressToNext = nextLevel
        ? ((points - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100
        : 100;

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 py-8 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="animate-pulse space-y-6">
                        <div className="h-12 bg-gray-200 rounded w-64"></div>
                        <div className="h-64 bg-gray-200 rounded-2xl"></div>
                        <div className="grid grid-cols-3 gap-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <Trophy className="w-8 h-8 text-yellow-500" />
                        <h1 className="text-3xl font-bold text-gray-900">Your Rewards</h1>
                    </div>
                    <p className="text-gray-600">Track your progress, earn points, and unlock exclusive benefits</p>
                </motion.div>

                {/* Level Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`bg-gradient-to-r ${currentLevel.color} rounded-3xl p-8 mb-8 text-white shadow-2xl`}
                >
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <p className="text-white/80 text-sm mb-1">Current Level</p>
                            <h2 className="text-4xl font-bold">{currentLevel.name}</h2>
                        </div>
                        <div className="text-right">
                            <p className="text-white/80 text-sm mb-1">Points</p>
                            <p className="text-4xl font-bold">{points.toLocaleString()}</p>
                        </div>
                    </div>

                    {nextLevel && (
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span>{points} points</span>
                                <span>{nextLevel.minPoints} points to {nextLevel.name}</span>
                            </div>
                            <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progressToNext}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                    className="h-full bg-white rounded-full"
                                />
                            </div>
                        </div>
                    )}

                    <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                        {currentLevel.benefits.map((benefit, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm">
                                <Star className="w-4 h-4" />
                                <span>{benefit}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 shadow-lg"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-orange-100 rounded-xl">
                                <TrendingUp className="w-6 h-6 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Total Orders</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 shadow-lg"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-red-100 rounded-xl">
                                <Flame className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Current Streak</p>
                                <p className="text-2xl font-bold text-gray-900">{streak} days</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 shadow-lg"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-100 rounded-xl">
                                <Gift className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Badges Earned</p>
                                <p className="text-2xl font-bold text-gray-900">{earnedBadges.length}/{badges.length}</p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Badges Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-2xl p-8 shadow-lg mb-8"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <Award className="w-6 h-6 text-yellow-500" />
                        <h3 className="text-2xl font-bold text-gray-900">Achievements</h3>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {badges.map((badge: any, index: number) => (
                            <motion.div
                                key={badge.id}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 + index * 0.05 }}
                                className={`p-4 rounded-xl border-2 transition-all ${badge.earned
                                    ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-300'
                                    : 'bg-gray-50 border-gray-200 opacity-50'
                                    }`}
                            >
                                <div className="text-4xl mb-2">{badge.icon}</div>
                                <h4 className="font-semibold text-gray-900 text-sm mb-1">{badge.name}</h4>
                                <p className="text-xs text-gray-600">{badge.description}</p>
                                {badge.earned && (
                                    <div className="mt-2 text-xs text-green-600 font-medium">✓ Unlocked</div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Loyalty Levels */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white rounded-2xl p-8 shadow-lg"
                >
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">Loyalty Levels</h3>
                    <div className="space-y-4">
                        {LOYALTY_LEVELS.map((level) => (
                            <div
                                key={level.name}
                                className={`p-4 rounded-xl border-2 transition-all ${level.name === currentLevel.name
                                    ? 'border-purple-500 bg-purple-50'
                                    : 'border-gray-200'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-bold text-lg">{level.name}</h4>
                                        <p className="text-sm text-gray-600">{level.minPoints}+ points</p>
                                    </div>
                                    {level.name === currentLevel.name && (
                                        <div className="px-3 py-1 bg-purple-500 text-white text-sm rounded-full">
                                            Current Level
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
