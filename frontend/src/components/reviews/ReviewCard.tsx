import { StarRating } from './StarRating';
import { User } from 'lucide-react';

interface ReviewCardProps {
    review: any;
}

export function ReviewCard({ review }: ReviewCardProps) {
    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center flex-shrink-0">
                    {review.user?.avatar ? (
                        <img
                            src={review.user.avatar}
                            alt={review.user.name}
                            className="w-full h-full rounded-full object-cover"
                        />
                    ) : (
                        <User className="w-6 h-6 text-white" />
                    )}
                </div>

                {/* Content */}
                <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                        <div>
                            <h4 className="font-semibold text-gray-900">
                                {review.user?.name || 'Anonymous'}
                            </h4>
                            <p className="text-sm text-gray-500">
                                {formatDate(review.createdAt)}
                            </p>
                        </div>
                        <StarRating rating={review.rating} readonly size="sm" />
                    </div>

                    <p className="text-gray-700 leading-relaxed">{review.comment}</p>

                    {review.images && review.images.length > 0 && (
                        <div className="flex gap-2 mt-3">
                            {review.images.map((image: string, index: number) => (
                                <img
                                    key={index}
                                    src={image}
                                    alt={`Review image ${index + 1}`}
                                    className="w-20 h-20 rounded-lg object-cover"
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
