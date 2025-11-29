import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { favoritesAPI } from '../../services/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface FavoriteButtonProps {
    dishId: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export function FavoriteButton({ dishId, size = 'md', className = '' }: FavoriteButtonProps) {
    const [isFavorite, setIsFavorite] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkFavoriteStatus();
    }, [dishId]);

    const checkFavoriteStatus = async () => {
        try {
            const response: any = await favoritesAPI.check(dishId);
            setIsFavorite(response.isFavorite);
        } catch (error) {
            // Silently fail - user might not be logged in
            console.error('Check favorite error:', error);
        }
    };

    const toggleFavorite = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            setLoading(true);

            if (isFavorite) {
                await favoritesAPI.remove(dishId);
                setIsFavorite(false);
                toast.success('Removed from favorites');
            } else {
                await favoritesAPI.add(dishId);
                setIsFavorite(true);
                toast.success('Added to favorites');
            }
        } catch (error: any) {
            console.error('Toggle favorite error:', error);
            toast.error(error.message || 'Failed to update favorites');
        } finally {
            setLoading(false);
        }
    };

    const sizeClasses = {
        sm: 'w-8 h-8',
        md: 'w-10 h-10',
        lg: 'w-12 h-12',
    };

    const iconSizes = {
        sm: 'w-4 h-4',
        md: 'w-5 h-5',
        lg: 'w-6 h-6',
    };

    return (
        <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleFavorite}
            disabled={loading}
            className={`
        ${sizeClasses[size]}
        rounded-full
        flex items-center justify-center
        transition-all
        ${isFavorite
                    ? 'bg-red-500 text-white shadow-lg'
                    : 'bg-white/90 backdrop-blur-sm text-gray-600 hover:bg-white hover:text-red-500'
                }
        ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
            <Heart
                className={`${iconSizes[size]} ${isFavorite ? 'fill-current' : ''}`}
            />
        </motion.button>
    );
}
