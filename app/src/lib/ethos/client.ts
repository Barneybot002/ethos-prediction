// Ethos API Client

const ETHOS_API_URL = process.env.NEXT_PUBLIC_ETHOS_API_URL || 'https://api.ethos.network';
const ETHOS_CLIENT_ID = process.env.NEXT_PUBLIC_ETHOS_CLIENT_ID || 'ethos-prediction-market@1.0.0';

interface RequestOptions {
    method?: 'GET' | 'POST';
    body?: Record<string, unknown>;
    authToken?: string;
}

class EthosClient {
    private baseUrl: string;
    private clientId: string;

    constructor() {
        this.baseUrl = ETHOS_API_URL;
        this.clientId = ETHOS_CLIENT_ID;
    }

    private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
        const { method = 'GET', body, authToken } = options;

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'X-Ethos-Client': this.clientId,
        };

        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }

        const config: RequestInit = {
            method,
            headers,
        };

        if (body && method === 'POST') {
            config.body = JSON.stringify(body);
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, config);

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(error.message || `API error: ${response.status}`);
        }

        return response.json();
    }

    // User endpoints
    async getUserByTwitterUsername(username: string) {
        return this.request<{ id: number; profileId: number; displayName: string; username: string; avatarUrl: string; score: number; status: string; userkeys: string[]; stats: { review: { received: { negative: number; neutral: number; positive: number } }; vouch: { given: { count: number }; received: { count: number } } } }>(
            `/api/v2/user/by/x/${encodeURIComponent(username)}`
        );
    }

    async getUserByAddress(address: string) {
        return this.request<{ id: number; profileId: number; displayName: string; username: string; avatarUrl: string; score: number; status: string; userkeys: string[]; stats: { review: { received: { negative: number; neutral: number; positive: number } }; vouch: { given: { count: number }; received: { count: number } } } }>(
            `/api/v2/user/by/address/${encodeURIComponent(address)}`
        );
    }

    async getUserById(userId: number) {
        return this.request<{ id: number; profileId: number; displayName: string; username: string; avatarUrl: string; score: number; status: string; userkeys: string[]; stats: { review: { received: { negative: number; neutral: number; positive: number } }; vouch: { given: { count: number }; received: { count: number } } } }>(
            `/api/v2/user/${userId}`
        );
    }

    async searchUsers(query: string, limit = 20, offset = 0) {
        return this.request<{ values: Array<{ id: number; profileId: number; displayName: string; username: string; avatarUrl: string; score: number }>; total: number }>(
            `/api/v2/users/search?query=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`
        );
    }

    // Score endpoints
    async getScoreByUserkey(userkey: string) {
        return this.request<{ score: number; level: string }>(
            `/api/v2/score/userkey?userkey=${encodeURIComponent(userkey)}`
        );
    }

    async getScoreByAddress(address: string) {
        return this.request<{ score: number; level: string }>(
            `/api/v2/score/address?address=${encodeURIComponent(address)}`
        );
    }

    // Profile endpoints
    async getProfiles(options: { limit?: number; offset?: number; sortField?: string; sortDirection?: 'asc' | 'desc' } = {}) {
        return this.request<{ values: Array<{ profile: unknown; user: { id: number; displayName: string; username: string; avatarUrl: string; score: number } }>; total: number }>(
            '/api/v2/profiles',
            {
                method: 'POST',
                body: {
                    limit: options.limit || 50,
                    offset: options.offset || 0,
                    sortField: options.sortField || 'createdAt',
                    sortDirection: options.sortDirection || 'desc',
                },
            }
        );
    }

    // Activities endpoints
    async getActivitiesByUserkey(userkey: string, options: { limit?: number; offset?: number } = {}) {
        return this.request<{ values: Array<{ id: number; type: string; createdAt: string; data: unknown }>; total: number }>(
            `/api/v2/activities/${encodeURIComponent(userkey)}?limit=${options.limit || 20}&offset=${options.offset || 0}`
        );
    }

    async getActivityById(activityType: string, id: number) {
        return this.request<{ id: number; type: string; createdAt: string; data: unknown; votes?: { upvotes: number; downvotes: number } }>(
            `/api/v2/activities/${activityType}/${id}`
        );
    }

    // Vouches endpoints
    async getVouches(options: { authorProfileId?: number; subjectProfileId?: number; limit?: number; offset?: number } = {}) {
        return this.request<{ values: Array<{ id: number; authorProfileId: number; subjectProfileId: number; balance: string; createdAt: number }>; total: number }>(
            '/api/v2/vouches',
            {
                method: 'POST',
                body: {
                    limit: options.limit || 20,
                    offset: options.offset || 0,
                    ...options,
                },
            }
        );
    }
}

// Export singleton instance
export const ethosClient = new EthosClient();
