import { Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

interface SustainabilityBadgeProps {
    score: number; // 0-100
    size?: 'sm' | 'md' | 'lg';
    showScore?: boolean;
}

export function SustainabilityBadge({ score, size = 'md', showScore = true }: SustainabilityBadgeProps) {
    const getColor = () => {
        if (score >= 80) return 'text-green-600 bg-green-100';
        if (score >= 60) return 'text-green-500 bg-green-50';
        if (score >= 40) return 'text-yellow-600 bg-yellow-100';
        return 'text-orange-600 bg-orange-100';
    };

    const getLabel = () => {
        if (score >= 80) return 'Excellent';
        if (score >= 60) return 'Good';
        if (score >= 40) return 'Fair';
        return 'Low';
    };

    const sizeClasses = {
        sm: 'text-xs px-2 py-1',
        md: 'text-sm px-3 py-1.5',
        lg: 'text-base px-4 py-2'
    };

    const iconSizes = {
        sm: 'w-3 h-3',
        md: 'w-4 h-4',
        lg: 'w-5 h-5'
    };

    return (
        <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`inline-flex items-center gap-1.5 rounded-full font-medium ${getColor()} ${sizeClasses[size]}`}
        >
            <Leaf className={iconSizes[size]} />
            {showScore ? (
                <span>{score}/100 Eco</span>
            ) : (
                <span>{getLabel()}</span>
            )}
        </motion.div>
    );
}
