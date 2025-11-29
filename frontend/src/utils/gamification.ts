// Gamification utility functions

export interface UserStats {
    totalOrders: number;
    totalSpent: number;
    uniqueKitchens: Set<string>;
    orderDates: Date[];
}

export interface Badge {
    id: string;
    name: string;
    description: string;
    icon: string;
    earned: boolean;
    earnedDate?: Date;
}

export interface LoyaltyLevel {
    name: string;
    minPoints: number;
    color: string;
    benefits: string[];
}

export const LOYALTY_LEVELS: LoyaltyLevel[] = [
    {
        name: 'Bronze',
        minPoints: 0,
        color: 'from-amber-600 to-amber-800',
        benefits: ['Earn 1 point per ₹1', 'Birthday discount']
    },
    {
        name: 'Silver',
        minPoints: 500,
        color: 'from-gray-400 to-gray-600',
        benefits: ['Earn 1.2 points per ₹1', 'Free delivery once/month', 'Priority support']
    },
    {
        name: 'Gold',
        minPoints: 2000,
        color: 'from-yellow-400 to-yellow-600',
        benefits: ['Earn 1.5 points per ₹1', 'Free delivery unlimited', 'Exclusive dishes']
    },
    {
        name: 'Platinum',
        minPoints: 5000,
        color: 'from-purple-400 to-purple-600',
        benefits: ['Earn 2 points per ₹1', 'VIP support', 'Early access to new kitchens']
    }
];

export function calculateLoyaltyPoints(totalSpent: number, currentLevel: string): number {
    const multipliers: Record<string, number> = {
        'Bronze': 1,
        'Silver': 1.2,
        'Gold': 1.5,
        'Platinum': 2
    };
    return Math.floor(totalSpent * (multipliers[currentLevel] || 1));
}

export function getCurrentLevel(points: number): LoyaltyLevel {
    for (let i = LOYALTY_LEVELS.length - 1; i >= 0; i--) {
        if (points >= LOYALTY_LEVELS[i].minPoints) {
            return LOYALTY_LEVELS[i];
        }
    }
    return LOYALTY_LEVELS[0];
}

export function getNextLevel(points: number): LoyaltyLevel | null {
    const currentLevel = getCurrentLevel(points);
    const currentIndex = LOYALTY_LEVELS.findIndex(l => l.name === currentLevel.name);
    return currentIndex < LOYALTY_LEVELS.length - 1 ? LOYALTY_LEVELS[currentIndex + 1] : null;
}

export function calculateStreak(orderDates: Date[]): number {
    if (orderDates.length === 0) return 0;

    const sortedDates = orderDates
        .map(d => new Date(d).toDateString())
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let streak = 1;
    let currentDate = new Date(sortedDates[0]);

    for (let i = 1; i < sortedDates.length; i++) {
        const prevDate = new Date(sortedDates[i]);
        const daysDiff = Math.floor((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff === 1) {
            streak++;
            currentDate = prevDate;
        } else if (daysDiff > 1) {
            break;
        }
    }

    return streak;
}

export function checkBadges(stats: UserStats): Badge[] {
    const badges: Badge[] = [
        {
            id: 'first-order',
            name: 'First Order',
            description: 'Placed your first order',
            icon: '🎉',
            earned: stats.totalOrders >= 1
        },
        {
            id: 'foodie-10',
            name: 'Foodie',
            description: 'Ordered 10 times',
            icon: '🍽️',
            earned: stats.totalOrders >= 10
        },
        {
            id: 'foodie-50',
            name: 'Super Foodie',
            description: 'Ordered 50 times',
            icon: '⭐',
            earned: stats.totalOrders >= 50
        },
        {
            id: 'explorer',
            name: 'Explorer',
            description: 'Ordered from 5 different kitchens',
            icon: '🗺️',
            earned: stats.uniqueKitchens.size >= 5
        },
        {
            id: 'big-spender',
            name: 'Big Spender',
            description: 'Spent over ₹5000',
            icon: '💰',
            earned: stats.totalSpent >= 5000
        },
        {
            id: 'streak-7',
            name: 'Week Warrior',
            description: '7-day ordering streak',
            icon: '🔥',
            earned: calculateStreak(stats.orderDates) >= 7
        },
        {
            id: 'weekend-warrior',
            name: 'Weekend Warrior',
            description: 'Ordered 3 weekends in a row',
            icon: '🎊',
            earned: checkWeekendStreak(stats.orderDates) >= 3
        }
    ];

    return badges;
}

function checkWeekendStreak(orderDates: Date[]): number {
    const weekends = orderDates.filter(d => {
        const day = new Date(d).getDay();
        return day === 0 || day === 6; // Sunday or Saturday
    });

    if (weekends.length === 0) return 0;

    // Group by week
    const weekGroups = new Map<string, boolean>();
    weekends.forEach(date => {
        const d = new Date(date);
        const weekKey = `${d.getFullYear()}-W${Math.ceil(d.getDate() / 7)}`;
        weekGroups.set(weekKey, true);
    });

    return weekGroups.size;
}
