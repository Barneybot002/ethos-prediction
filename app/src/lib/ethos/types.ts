// Ethos API Types based on API v2 documentation

export interface EthosUser {
    id: number;
    profileId: number;
    displayName: string;
    username: string;
    avatarUrl: string | null;
    description: string | null;
    score: number;
    status: 'ACTIVE' | 'INACTIVE';
    userkeys: string[];
    xpTotal: number;
    xpStreakDays: number;
    influenceFactor: number;
    influenceFactorPercentile: number;
    links: {
        profile: string;
        scoreBreakdown: string;
    };
    stats: {
        review: {
            received: {
                negative: number;
                neutral: number;
                positive: number;
            };
        };
        vouch: {
            given: {
                amountWeiTotal: number;
                count: number;
            };
            received: {
                amountWeiTotal: number;
                count: number;
            };
        };
    };
}

export interface EthosProfile {
    id: number;
    archived: boolean;
    createdAt: number;
    updatedAt: number;
    invitesAvailable: number;
    invitedBy: number | null;
}

export interface EthosScore {
    score: number;
    level: 'untrusted' | 'neutral' | 'trusted' | 'highly-trusted' | 'exemplary';
}

export interface EthosUserWithProfile {
    profile: EthosProfile;
    user: EthosUser;
    inviterUser?: EthosUser;
}

export interface EthosActivity {
    id: number;
    type: ActivityType;
    author: EthosUser;
    subject?: EthosUser;
    createdAt: string;
    data: Record<string, unknown>;
    votes?: {
        upvotes: number;
        downvotes: number;
    };
    replyCount?: number;
}

export type ActivityType =
    | 'attestation'
    | 'broker-post'
    | 'human-verification'
    | 'invitation-accepted'
    | 'market'
    | 'market-vote'
    | 'reply'
    | 'review'
    | 'slash'
    | 'unvouch'
    | 'vote'
    | 'vouch'
    | 'xp-tip';

export interface EthosVouch {
    id: number;
    archived: boolean;
    unhealthy: boolean;
    authorProfileId: number;
    subjectProfileId: number;
    deposited: string;
    withdrawn: string;
    balance: string;
    comment: string | null;
    createdAt: number;
    updatedAt: number;
}

// Prediction Market Types
export type PredictionType =
    | 'SCORE_THRESHOLD'
    | 'SCORE_CHANGE'
    | 'REVIEW_VOTES'
    | 'VOUCH_COUNT'
    | 'SLASH_EVENT';

export interface PredictionTemplate {
    type: PredictionType;
    template: string;
    description: string;
}

export interface Market {
    id: string;
    targetUserkey: string;
    targetUser: EthosUser;
    predictionType: PredictionType;
    predictionText: string;
    threshold: number;
    deadline: Date;
    yesPool: bigint;
    noPool: bigint;
    resolved: boolean;
    result?: boolean;
    createdAt: Date;
}

export interface Bet {
    id: string;
    marketId: string;
    userAddress: string;
    isYes: boolean;
    amount: bigint;
    claimed: boolean;
    createdAt: Date;
}

// API Response wrappers
export interface PaginatedResponse<T> {
    values: T[];
    total: number;
    limit: number;
    offset: number;
}

export interface ApiError {
    error: string;
    message: string;
    statusCode: number;
}

// Score level utilities
export const MINIMUM_PREDICTION_SCORE = 1400;

export function getScoreLevel(score: number): {
    label: string;
    color: string;
    className: string;
} {
    if (score >= 2000) return { label: 'Exemplary', color: '#10B981', className: 'score-exceptional' };
    if (score >= 1600) return { label: 'Highly Trusted', color: '#3B82F6', className: 'score-trusted' };
    if (score >= 1400) return { label: 'Trusted', color: '#3B82F6', className: 'score-trusted' };
    if (score >= 800) return { label: 'Neutral', color: '#9CA3AF', className: 'score-neutral' };
    if (score >= 400) return { label: 'Untrusted', color: '#F59E0B', className: 'score-untrusted' };
    return { label: 'Negative', color: '#EF4444', className: 'score-negative' };
}

export function isEligibleForPrediction(score: number): boolean {
    return score >= MINIMUM_PREDICTION_SCORE;
}
