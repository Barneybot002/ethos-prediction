'use client';

import { useQuery } from '@tanstack/react-query';
import { ethosClient } from '@/lib/ethos/client';
import { useAuth } from '@/hooks/useAuth';

export function useEthosProfile() {
    const { twitterUsername, walletAddress, authenticated } = useAuth();

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['ethosProfile', twitterUsername, walletAddress],
        queryFn: async () => {
            // Try Twitter username first
            if (twitterUsername) {
                try {
                    const user = await ethosClient.getUserByTwitterUsername(twitterUsername);
                    return {
                        found: true,
                        user,
                        source: 'twitter' as const,
                    };
                } catch {
                    // User not found by Twitter, try wallet
                }
            }

            // Try wallet address
            if (walletAddress) {
                try {
                    const user = await ethosClient.getUserByAddress(walletAddress);
                    return {
                        found: true,
                        user,
                        source: 'wallet' as const,
                    };
                } catch {
                    // User not found by wallet either
                }
            }

            return {
                found: false,
                user: null,
                source: null,
            };
        },
        enabled: authenticated && !!(twitterUsername || walletAddress),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    });

    return {
        isLoading,
        error,
        refetch,
        isEthosUser: data?.found ?? false,
        ethosUser: data?.user ?? null,
        ethosScore: data?.user?.score ?? null,
        source: data?.source ?? null,
    };
}
