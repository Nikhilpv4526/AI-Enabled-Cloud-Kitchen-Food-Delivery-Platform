import { Star } from 'lucide-react';
import { useState } from 'react';

interface StarRatingProps {
    rating: number;
    onRatingChange?: (rating: number) => void;
    size?: 'sm' | 'md' | 'lg';
    readonly?: boolean;
    showCount?: boolean;
    count?: number;
}

export function StarRating({
    rating,
    onRatingChange,
    size = 'md',
    readonly = false,
    showCount = false,
    count = 0,
}: StarRatingProps) {
    const [hoverRating, setHoverRating] = useState(0);

    const sizes = {
        sm: 'w-4 h-4',
        md: 'w-5 h-5',
        lg: 'w-6 h-6',
    };

    const handleClick = (value: number) => {
        if (!readonly && onRatingChange) {
            onRatingChange(value);
        }
    };

    const handleMouseEnter = (value: number) => {
        if (!readonly) {
            setHoverRating(value);
        }
    };

    const handleMouseLeave = () => {
        if (!readonly) {
            setHoverRating(0);
        }
    };

    const displayRating = hoverRating || rating;

    return (
        <div className="flex items-center gap-1">
            <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((value) => (
                    <button
                        key={value}
                        type="button"
                        onClick={() => handleClick(value)}
                        onMouseEnter={() => handleMouseEnter(value)}
                        onMouseLeave={handleMouseLeave}
                        disabled={readonly}
                        className={`
              ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}
              transition-transform
              ${!readonly && 'focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-1 rounded'}
            `}
                        aria-label={`Rate ${value} stars`}
                    >
                        <Star
                            className={`
                ${sizes[size]}
                ${value <= displayRating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'fill-none text-gray-300'
                                }
                transition-colors
              `}
                        />
                    </button>
                ))}
            </div>
            {showCount && count > 0 && (
                <span className="text-sm text-gray-600 ml-1">
                    ({count})
                </span>
            )}
        </div>
    );
}
