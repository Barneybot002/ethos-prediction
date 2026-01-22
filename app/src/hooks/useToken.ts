'use client';

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { ETHOS_TEST_TOKEN_ABI, CONTRACT_ADDRESSES } from '@/lib/contracts/abis';
import { useAuth } from '@/hooks/useAuth';

export function useTokenBalance() {
    const { walletAddress } = useAuth();

    const { data: balance, isLoading, refetch } = useReadContract({
        address: CONTRACT_ADDRESSES.token as `0x${string}`,
        abi: ETHOS_TEST_TOKEN_ABI,
        functionName: 'balanceOf',
        args: walletAddress ? [walletAddress as `0x${string}`] : undefined,
        query: {
            enabled: !!walletAddress && !!CONTRACT_ADDRESSES.token,
        },
    });

    return {
        balance: balance ? formatEther(balance as bigint) : '0',
        balanceRaw: balance as bigint | undefined,
        isLoading,
        refetch,
    };
}

export function useFaucet() {
    const { walletAddress } = useAuth();

    // Read last claim timestamp
    const { data: lastClaim, isLoading: isLoadingLastClaim, refetch: refetchLastClaim } = useReadContract({
        address: CONTRACT_ADDRESSES.token as `0x${string}`,
        abi: ETHOS_TEST_TOKEN_ABI,
        functionName: 'lastClaim',
        args: walletAddress ? [walletAddress as `0x${string}`] : undefined,
        query: {
            enabled: !!walletAddress && !!CONTRACT_ADDRESSES.token,
        },
    });

    // Read cooldown duration
    const { data: cooldown, isLoading: isLoadingCooldownRead, refetch: refetchCooldownRead } = useReadContract({
        address: CONTRACT_ADDRESSES.token as `0x${string}`,
        abi: ETHOS_TEST_TOKEN_ABI,
        functionName: 'COOLDOWN',
        query: {
            enabled: !!CONTRACT_ADDRESSES.token,
        },
    });

    const { writeContract, data: hash, isPending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    const claimFaucet = async () => {
        if (!CONTRACT_ADDRESSES.token) return;

        writeContract({
            address: CONTRACT_ADDRESSES.token as `0x${string}`,
            abi: ETHOS_TEST_TOKEN_ABI,
            functionName: 'claim',
        });
    };

    // Compute cooldown seconds based on lastClaim + COOLDOWN - now
    const nowSec = Math.floor(Date.now() / 1000);
    const cooldownSeconds = lastClaim !== undefined && cooldown !== undefined
        ? Math.max(0, Number(lastClaim) + Number(cooldown) - nowSec)
        : 0;
    const canClaim = cooldownSeconds === 0 && !!walletAddress;

    return {
        claimFaucet,
        canClaim,
        cooldownSeconds,
        isPending,
        isConfirming,
        isSuccess,
        isLoadingCooldown: isLoadingLastClaim || isLoadingCooldownRead,
        refetchCooldown: async () => {
            await Promise.all([refetchLastClaim?.(), refetchCooldownRead?.()]);
        },
        hash,
    };
}

export function useTokenAllowance(spender: string) {
    const { walletAddress } = useAuth();

    const { data: allowance, isLoading, refetch } = useReadContract({
        address: CONTRACT_ADDRESSES.token as `0x${string}`,
        abi: ETHOS_TEST_TOKEN_ABI,
        functionName: 'allowance',
        args: walletAddress && spender ? [walletAddress as `0x${string}`, spender as `0x${string}`] : undefined,
        query: {
            enabled: !!walletAddress && !!spender && !!CONTRACT_ADDRESSES.token,
        },
    });

    return {
        allowance: allowance ? formatEther(allowance as bigint) : '0',
        allowanceRaw: allowance as bigint | undefined,
        isLoading,
        refetch,
    };
}

export function useTokenApproval() {
    const { writeContract, data: hash, isPending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    const approve = async (spender: string, amount: string) => {
        if (!CONTRACT_ADDRESSES.token) return;

        writeContract({
            address: CONTRACT_ADDRESSES.token as `0x${string}`,
            abi: ETHOS_TEST_TOKEN_ABI,
            functionName: 'approve',
            args: [spender as `0x${string}`, parseEther(amount)],
        });
    };

    return {
        approve,
        isPending,
        isConfirming,
        isSuccess,
        hash,
    };
}
export function useTokenTransfer() {
    const { writeContract, data: hash, isPending } = useWriteContract();

    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    const transfer = async (to: string, amount: string) => {
        if (!CONTRACT_ADDRESSES.token) return;

        writeContract({
            address: CONTRACT_ADDRESSES.token as `0x${string}`,
            abi: ETHOS_TEST_TOKEN_ABI,
            functionName: 'transfer',
            args: [to as `0x${string}`, parseEther(amount)],
        });
    };

    return {
        transfer,
        isPending,
        isConfirming,
        isSuccess,
        hash,
    };
}
