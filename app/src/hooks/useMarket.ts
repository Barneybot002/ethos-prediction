'use client';

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { ETHOS_PREDICTION_MARKET_ABI, CONTRACT_ADDRESSES, PREDICTION_TYPE_ENUM } from '@/lib/contracts/abis';
import { useAuth } from '@/hooks/useAuth';
import { PredictionType } from '@/lib/ethos/types';

export function useMarketCount() {
    const { data: count, isLoading, refetch } = useReadContract({
        address: CONTRACT_ADDRESSES.market as `0x${string}`,
        abi: ETHOS_PREDICTION_MARKET_ABI,
        functionName: 'marketCount',
        query: {
            enabled: !!CONTRACT_ADDRESSES.market,
        },
    });

    return {
        count: count ? Number(count) : 0,
        isLoading,
        refetch,
    };
}

export function useMarket(marketId: number) {
    const { data, isLoading, refetch } = useReadContract({
        address: CONTRACT_ADDRESSES.market as `0x${string}`,
        abi: ETHOS_PREDICTION_MARKET_ABI,
        functionName: 'getMarket',
        args: [BigInt(marketId)],
        query: {
            enabled: !!CONTRACT_ADDRESSES.market,
        },
    });

    if (!data) {
        return { market: null, isLoading, refetch };
    }

    const [targetUserkey, predictionType, predictionText, threshold, deadline, yesPool, noPool, resolved, result] = data as [
        string, number, string, bigint, bigint, bigint, bigint, boolean, boolean
    ];

    return {
        market: {
            targetUserkey,
            predictionType: predictionType as number,
            predictionText,
            threshold: Number(threshold),
            deadline: new Date(Number(deadline) * 1000),
            yesPool: Number(yesPool),
            noPool: Number(noPool),
            resolved,
            result,
        },
        isLoading,
        refetch,
    };
}

export function useUserBet(marketId: number) {
    const { walletAddress } = useAuth();

    const { data, isLoading, refetch } = useReadContract({
        address: CONTRACT_ADDRESSES.market as `0x${string}`,
        abi: ETHOS_PREDICTION_MARKET_ABI,
        functionName: 'getUserBet',
        args: walletAddress ? [BigInt(marketId), walletAddress as `0x${string}`] : undefined,
        query: {
            enabled: !!walletAddress && !!CONTRACT_ADDRESSES.market,
        },
    });

    if (!data) {
        return { bet: null, isLoading, refetch };
    }

    const [amount, isYes, claimed] = data as [bigint, boolean, boolean];

    return {
        bet: {
            amount: Number(amount),
            isYes,
            claimed,
        },
        isLoading,
        refetch,
    };
}

export function useCreateMarket() {
    const { writeContract, data: hash, isPending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    const createMarket = async (
        targetUserkey: string,
        predictionType: PredictionType,
        predictionText: string,
        threshold: number,
        deadline: Date
    ) => {
        if (!CONTRACT_ADDRESSES.market) return;

        const typeIndex = PREDICTION_TYPE_ENUM[predictionType];
        const deadlineTimestamp = Math.floor(deadline.getTime() / 1000);

        writeContract({
            address: CONTRACT_ADDRESSES.market as `0x${string}`,
            abi: ETHOS_PREDICTION_MARKET_ABI,
            functionName: 'createMarket',
            args: [targetUserkey, typeIndex, predictionText, BigInt(threshold), BigInt(deadlineTimestamp)],
        });
    };

    return {
        createMarket,
        isPending,
        isConfirming,
        isSuccess,
        hash,
    };
}

export function usePlaceBet() {
    const { writeContract, data: hash, isPending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    const placeBet = async (marketId: number, isYes: boolean, amount: string) => {
        if (!CONTRACT_ADDRESSES.market) return;

        writeContract({
            address: CONTRACT_ADDRESSES.market as `0x${string}`,
            abi: ETHOS_PREDICTION_MARKET_ABI,
            functionName: 'bet',
            args: [BigInt(marketId), isYes, parseEther(amount)],
        });
    };

    return {
        placeBet,
        isPending,
        isConfirming,
        isSuccess,
        hash,
    };
}

export function useClaimReward() {
    const { writeContract, data: hash, isPending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    const claimReward = async (marketId: number) => {
        if (!CONTRACT_ADDRESSES.market) return;

        writeContract({
            address: CONTRACT_ADDRESSES.market as `0x${string}`,
            abi: ETHOS_PREDICTION_MARKET_ABI,
            functionName: 'claim',
            args: [BigInt(marketId)],
        });
    };

    return {
        claimReward,
        isPending,
        isConfirming,
        isSuccess,
        hash,
    };
}
