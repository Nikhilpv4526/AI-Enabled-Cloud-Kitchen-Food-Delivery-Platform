import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trophy, Users, BarChart3, Sparkles } from 'lucide-react';

const features = [
    {
        icon: Trophy,
        title: 'Rewards & Points',
        description: 'Earn points, unlock badges, and get exclusive rewards',
        path: '/rewards',
        gradient: 'from-yellow-500 to-orange-500',
        bgGradient: 'from-yellow-50 to-orange-50'
    },
    {
        icon: Users,
        title: 'Group Ordering',
        description: 'Order together and split bills with friends',
        path: '/group-order',
        gradient: 'from-blue-500 to-purple-500',
        bgGradient: 'from-blue-50 to-purple-50'
    },
    {
        icon: BarChart3,
        title: 'Your Analytics',
        description: 'Track your spending, favorites, and order trends',
        path: '/analytics',
        gradient: 'from-green-500 to-teal-500',
        bgGradient: 'from-green-50 to-teal-50'
    }
];

export function FeatureCards() {
    const navigate = useNavigate();

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                    <motion.button
                        key={feature.path}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => navigate(feature.path)}
                        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${feature.bgGradient} p-6 text-left shadow-lg hover:shadow-xl transition-all group`}
                    >
                        {/* Animated background gradient */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

                        {/* Icon with gradient background */}
                        <div className={`relative mb-4 inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient}`}>
                            <Icon className="w-6 h-6 text-white" />
                        </div>

                        {/* Content */}
                        <div className="relative">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                                {feature.title}
                                <Sparkles className="w-4 h-4 text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </h3>
                            <p className="text-sm text-gray-600">
                                {feature.description}
                            </p>
                        </div>

                        {/* Hover arrow */}
                        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <svg className="w-5 h-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </motion.button>
                );
            })}
        </div>
    );
}
