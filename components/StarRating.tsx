import React, { useState } from 'react';

interface StarRatingProps {
    rating: number;
    onRate: (rating: number) => void;
    size?: number;
}

const StarRating: React.FC<StarRatingProps> = ({ rating, onRate, size = 24 }) => {
    const [hoverRating, setHoverRating] = useState(0);

    return (
        <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, index) => {
                const starValue = index + 1;
                return (
                    <button
                        key={starValue}
                        type="button"
                        className="focus:outline-none"
                        onClick={() => onRate(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${starValue} out of 5 stars`}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            width={size}
                            height={size}
                            className={`transition-colors duration-200 ${
                                (hoverRating || rating) >= starValue ? 'text-yellow-400' : 'text-slate-300 dark:text-slate-600'
                            }`}
                        >
                            <path
                                fillRule="evenodd"
                                d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.007z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </button>
                );
            })}
        </div>
    );
};

export default StarRating;