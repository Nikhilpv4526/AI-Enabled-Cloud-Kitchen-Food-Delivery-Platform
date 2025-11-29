import { useState, useEffect } from 'react';
import { ReviewCard } from './ReviewCard';
import { reviewAPI } from '../../services/api';
import { Star } from 'lucide-react';

interface ReviewsListProps {
    dishId?: string;
    kitchenId?: string;
}

export function ReviewsList({ dishId, kitchenId }: ReviewsListProps) {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReviews();
    }, [dishId, kitchenId]);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            let response: any;

            if (dishId) {
                response = await reviewAPI.getByDish(dishId);
            } else if (kitchenId) {
                response = await reviewAPI.getByKitchen(kitchenId);
            }

            setReviews(response?.reviews || []);
        } catch (error) {
            // Silently handle - reviews might not exist yet
            console.log('No reviews found or error fetching reviews');
            setReviews([]);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    if (reviews.length === 0) {
        return (
            <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
                <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">No reviews yet. Be the first to review!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Reviews ({reviews.length})
            </h3>
            {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
            ))}
        </div>
    );
}
