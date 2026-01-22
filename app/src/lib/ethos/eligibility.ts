// Eligibility utilities for prediction targets
import { ethosClient } from './client';
import { MINIMUM_PREDICTION_SCORE, isEligibleForPrediction } from './types';

export interface EligibleUser {
    id: number;
    profileId: number;
    displayName: string;
    username: string;
    avatarUrl: string | null;
    score: number;
}

/**
 * Search for users eligible for predictions (score >= 1400)
 */
export async function searchEligibleUsers(query: string): Promise<EligibleUser[]> {
    try {
        const result = await ethosClient.searchUsers(query, 50);

        // Filter to only users with score >= 1400
        return result.values.filter(user => isEligibleForPrediction(user.score));
    } catch (error) {
        console.error('Error searching eligible users:', error);
        return [];
    }
}

/**
 * Get top eligible users for prediction suggestions
 */
export async function getTopEligibleUsers(limit = 20): Promise<EligibleUser[]> {
    try {
        const result = await ethosClient.getProfiles({
            limit: 100, // Fetch more to ensure we have enough after filtering
            sortField: 'createdAt',
            sortDirection: 'desc',
        });

        // Filter and map to eligible users
        const eligible = result.values
            .filter(item => isEligibleForPrediction(item.user.score))
            .slice(0, limit)
            .map(item => ({
                id: item.user.id,
                profileId: item.user.id,
                displayName: item.user.displayName,
                username: item.user.username,
                avatarUrl: item.user.avatarUrl,
                score: item.user.score,
            }));

        return eligible;
    } catch (error) {
        console.error('Error fetching top eligible users:', error);
        return [];
    }
}

/**
 * Check if a specific user is eligible for predictions
 */
export async function checkUserEligibility(userkey: string): Promise<{
    eligible: boolean;
    score: number;
    reason?: string;
}> {
    try {
        const scoreData = await ethosClient.getScoreByUserkey(userkey);

        if (isEligibleForPrediction(scoreData.score)) {
            return {
                eligible: true,
                score: scoreData.score,
            };
        }

        return {
            eligible: false,
            score: scoreData.score,
            reason: `Score ${scoreData.score} is below minimum requirement of ${MINIMUM_PREDICTION_SCORE}`,
        };
    } catch (error) {
        return {
            eligible: false,
            score: 0,
            reason: 'User not found or error fetching score',
        };
    }
}

export { MINIMUM_PREDICTION_SCORE, isEligibleForPrediction };
