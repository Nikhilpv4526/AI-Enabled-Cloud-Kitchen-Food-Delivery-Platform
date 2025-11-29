import { useState } from 'react';
import { StarRating } from './StarRating';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { reviewAPI } from '../../services/api';
import { toast } from 'sonner';

interface ReviewFormProps {
    dishId?: string;
    kitchenId?: string;
    onSuccess?: () => void;
}

export function ReviewForm({ dishId, kitchenId, onSuccess }: ReviewFormProps) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (rating === 0) {
            toast.error('Please select a rating');
            return;
        }

        if (comment.length < 10) {
            toast.error('Comment must be at least 10 characters');
            return;
        }

        try {
            setLoading(true);
            await reviewAPI.create({ dishId, kitchenId, rating, comment });
            toast.success('Review submitted successfully!');
            setRating(0);
            setComment('');
            onSuccess?.();
        } catch (error: any) {
            console.error('Submit review error:', error);
            toast.error(error.message || 'Failed to submit review');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Write a Review</h3>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Rating
                </label>
                <StarRating rating={rating} onRatingChange={setRating} size="lg" />
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Review
                </label>
                <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience... (minimum 10 characters)"
                    rows={4}
                    className="w-full"
                />
                <p className="text-sm text-gray-500 mt-1">
                    {comment.length} / 10 characters minimum
                </p>
            </div>

            <Button
                type="submit"
                disabled={loading || rating === 0 || comment.length < 10}
                className="w-full bg-orange-500 hover:bg-orange-600"
            >
                {loading ? 'Submitting...' : 'Submit Review'}
            </Button>
        </form>
    );
}
