// Prediction Templates for Random Market Generation
import { PredictionType, PredictionTemplate, EthosUser } from './types';

export const PREDICTION_TEMPLATES: PredictionTemplate[] = [
    {
        type: 'SCORE_THRESHOLD',
        template: "Will {name}'s score hit {threshold} by {date}?",
        description: 'Predict if a user will reach a specific score by a deadline',
    },
    {
        type: 'SCORE_CHANGE',
        template: "Will {name}'s score {direction} by {amount} in {days} days?",
        description: 'Predict if a score will increase or decrease by an amount',
    },
    {
        type: 'REVIEW_VOTES',
        template: "Will {name}'s next review get >{count} upvotes?",
        description: "Predict the popularity of a user's next review",
    },
    {
        type: 'VOUCH_COUNT',
        template: "Will {name} receive {count}+ vouches this week?",
        description: 'Predict how many vouches a user will receive',
    },
    {
        type: 'SLASH_EVENT',
        template: "Will {name} get slashed in the next {hours} hours?",
        description: 'Predict if a slash event will occur',
    },
];

interface GeneratedPrediction {
    type: PredictionType;
    text: string;
    threshold: number;
    deadline: Date;
}

/**
 * Generate a random prediction for a user
 */
export function generateRandomPrediction(user: Pick<EthosUser, 'displayName' | 'score'>): GeneratedPrediction {
    const template = PREDICTION_TEMPLATES[Math.floor(Math.random() * PREDICTION_TEMPLATES.length)];
    const now = new Date();

    switch (template.type) {
        case 'SCORE_THRESHOLD': {
            // Generate a threshold 50-200 points above or below current score
            const delta = Math.floor(Math.random() * 150) + 50;
            const direction = Math.random() > 0.5 ? 1 : -1;
            const threshold = Math.max(0, Math.min(2800, user.score + (delta * direction)));
            const daysFromNow = Math.floor(Math.random() * 14) + 7; // 7-21 days
            const deadline = new Date(now.getTime() + daysFromNow * 24 * 60 * 60 * 1000);

            return {
                type: 'SCORE_THRESHOLD',
                text: `Will ${user.displayName}'s score hit ${threshold} by ${formatDate(deadline)}?`,
                threshold,
                deadline,
            };
        }

        case 'SCORE_CHANGE': {
            const amount = Math.floor(Math.random() * 100) + 50; // 50-150 points
            const direction = Math.random() > 0.5 ? 'increase' : 'decrease';
            const days = Math.floor(Math.random() * 7) + 3; // 3-10 days
            const deadline = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

            return {
                type: 'SCORE_CHANGE',
                text: `Will ${user.displayName}'s score ${direction} by ${amount}+ in ${days} days?`,
                threshold: amount,
                deadline,
            };
        }

        case 'REVIEW_VOTES': {
            const count = Math.floor(Math.random() * 15) + 5; // 5-20 votes
            const days = Math.floor(Math.random() * 7) + 7; // 7-14 days
            const deadline = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

            return {
                type: 'REVIEW_VOTES',
                text: `Will ${user.displayName}'s next review get >${count} upvotes?`,
                threshold: count,
                deadline,
            };
        }

        case 'VOUCH_COUNT': {
            const count = Math.floor(Math.random() * 5) + 2; // 2-7 vouches
            const deadline = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 1 week

            return {
                type: 'VOUCH_COUNT',
                text: `Will ${user.displayName} receive ${count}+ vouches this week?`,
                threshold: count,
                deadline,
            };
        }

        case 'SLASH_EVENT': {
            const hours = Math.floor(Math.random() * 72) + 24; // 24-96 hours
            const deadline = new Date(now.getTime() + hours * 60 * 60 * 1000);

            return {
                type: 'SLASH_EVENT',
                text: `Will ${user.displayName} get slashed in the next ${hours} hours?`,
                threshold: 1,
                deadline,
            };
        }

        default:
            throw new Error(`Unknown prediction type: ${template.type}`);
    }
}

function formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Get prediction type display info
 */
export function getPredictionTypeInfo(type: PredictionType): {
    label: string;
    emoji: string;
    color: string;
} {
    switch (type) {
        case 'SCORE_THRESHOLD':
            return { label: 'Score Target', emoji: '🎯', color: 'var(--color-accent-purple)' };
        case 'SCORE_CHANGE':
            return { label: 'Score Change', emoji: '📈', color: 'var(--color-accent-blue)' };
        case 'REVIEW_VOTES':
            return { label: 'Review Votes', emoji: '👍', color: 'var(--color-accent-teal)' };
        case 'VOUCH_COUNT':
            return { label: 'Vouch Count', emoji: '🤝', color: 'var(--color-success)' };
        case 'SLASH_EVENT':
            return { label: 'Slash Event', emoji: '⚡', color: 'var(--color-error)' };
        default:
            return { label: 'Unknown', emoji: '❓', color: 'var(--color-text-secondary)' };
    }
}
