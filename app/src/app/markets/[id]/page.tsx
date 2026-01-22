'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Check, AlertCircle, Loader2, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow, format } from 'date-fns';
import { formatEther, parseEther } from 'viem';

import { useMarket, useUserBet, usePlaceBet, useClaimReward } from '@/hooks/useMarket';
import { useTokenBalance, useTokenTransfer } from '@/hooks/useToken';
import { useAuth } from '@/hooks/useAuth';
import { CONTRACT_ADDRESSES } from '@/lib/contracts/abis';
import { getScoreLevel, PredictionType } from '@/lib/ethos/types';
import { getPredictionTypeInfo } from '@/lib/ethos/predictions';
import { ethosClient } from '@/lib/ethos/client';

export default function MarketDetailPage() {
    const params = useParams();
    const marketId = parseInt(params.id as string);

    const { authenticated, walletAddress } = useAuth();
    const { market, isLoading: isLoadingMarket, refetch: refetchMarket } = useMarket(marketId);
    const { bet: userBet, isLoading: isLoadingBet, refetch: refetchBet } = useUserBet(marketId);
    const { balance, refetch: refetchBalance } = useTokenBalance();
    const { transfer, isPending: isBetting, isConfirming: isConfirmingBet, isSuccess: betSuccess } = useTokenTransfer();
    const { claimReward, isPending: isClaiming, isConfirming: isConfirmingClaim, isSuccess: claimSuccess } = useClaimReward();

    const [betAmount, setBetAmount] = useState('10');
    const [betSide, setBetSide] = useState<'yes' | 'no'>('yes');
    const [liveScore, setLiveScore] = useState<number | null>(null);
    const [targetUsername, setTargetUsername] = useState<string | null>(null);

    // Parse userkey to get username
    useEffect(() => {
        if (market?.targetUserkey) {
            const parts = market.targetUserkey.split(':');
            const username = parts[parts.length - 1];
            setTargetUsername(username);
        }
    }, [market?.targetUserkey]);

    // Fetch live score
    useEffect(() => {
        async function fetchScore() {
            if (!market?.targetUserkey) return;
            try {
                const scoreData = await ethosClient.getScoreByUserkey(market.targetUserkey);
                setLiveScore(scoreData.score);
            } catch (error) {
                console.error('Failed to fetch score:', error);
            }
        }
        fetchScore();
    }, [market?.targetUserkey]);

    // Refresh data after successful transactions
    useEffect(() => {
        if (betSuccess) {
            refetchMarket();
            refetchBet();
        }
    }, [betSuccess, refetchMarket, refetchBet]);


    useEffect(() => {
        if (claimSuccess) {
            refetchBet();
        }
    }, [claimSuccess, refetchBet]);

    if (isLoadingMarket) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
            </div>
        );
    }

    if (!market) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <AlertCircle className="w-12 h-12 text-[var(--color-error)]" />
                <p className="text-lg">Market not found</p>
                <Link href="/markets" className="btn-primary">
                    Back to Markets
                </Link>
            </div>
        );
    }

    const totalPool = market.yesPool + market.noPool;
    const yesPercentage = totalPool > 0 ? (market.yesPool / totalPool) * 100 : 50;
    const noPercentage = totalPool > 0 ? (market.noPool / totalPool) * 100 : 50;
    const isExpired = new Date() > market.deadline;
    const canBet = !market.resolved && !isExpired && !userBet?.amount;
    const canClaim = market.resolved && userBet && userBet.amount > 0 && !userBet.claimed;
    const userWon = market.resolved && userBet && userBet.isYes === market.result;

    const needsApproval = parseFloat(allowance) < parseFloat(betAmount);
    const hasSufficientBalance = parseFloat(balance) >= parseFloat(betAmount);

    const predictionInfo = getPredictionTypeInfo(market.predictionType as PredictionType);
    const scoreInfo = liveScore ? getScoreLevel(liveScore) : null;

    const handleBet = async () => {
        await transfer(CONTRACT_ADDRESSES.market, betAmount);
    };

    const handleClaim = async () => {
        await claimReward(marketId);
    };

    // Calculate potential winnings
    const potentialWinnings = () => {
        const amount = parseFloat(betAmount);
        if (!amount || totalPool === 0) return amount * 2;

        const newTotalPool = totalPool + amount * 1e18;
        const winningPool = betSide === 'yes'
            ? market.yesPool + amount * 1e18
            : market.noPool + amount * 1e18;

        return (amount * 1e18 * newTotalPool / winningPool) / 1e18;
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Back Button */}
            <Link
                href="/markets"
                className="inline-flex items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] mb-6 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Markets
            </Link>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Market Header */}
                    <div className="card p-6">
                        <div className="flex items-start justify-between mb-4">
                            <span
                                className="text-sm px-3 py-1 rounded-full font-medium"
                                style={{ backgroundColor: `${predictionInfo.color}20`, color: predictionInfo.color }}
                            >
                                {predictionInfo.emoji} {predictionInfo.label}
                            </span>
                            {market.resolved ? (
                                <span className={`text-sm px-3 py-1 rounded-full font-medium ${market.result
                                    ? 'bg-[var(--color-success)]/20 text-[var(--color-success)]'
                                    : 'bg-[var(--color-error)]/20 text-[var(--color-error)]'
                                    }`}>
                                    Resolved: {market.result ? 'YES' : 'NO'}
                                </span>
                            ) : isExpired ? (
                                <span className="text-sm px-3 py-1 rounded-full font-medium bg-[var(--color-warning)]/20 text-[var(--color-warning)]">
                                    Pending Resolution
                                </span>
                            ) : (
                                <span className="text-sm px-3 py-1 rounded-full font-medium bg-[var(--color-accent)]/20 text-[var(--color-accent)]">
                                    Active
                                </span>
                            )}
                        </div>

                        <h1 className="text-2xl font-bold mb-4">{market.predictionText}</h1>

                        {/* Target User Info */}
                        <div className="flex items-center gap-3 p-4 rounded-lg bg-[var(--color-bg-secondary)] mb-4">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-secondary)] flex items-center justify-center text-white font-bold">
                                {targetUsername?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <div className="flex-1">
                                <p className="font-semibold">@{targetUsername}</p>
                                <div className="flex items-center gap-2">
                                    {liveScore && scoreInfo ? (
                                        <span className={`text-sm px-2 py-0.5 rounded ${scoreInfo.className}`}>
                                            Score: {liveScore}
                                        </span>
                                    ) : (
                                        <span className="text-sm text-[var(--color-text-muted)]">Loading score...</span>
                                    )}
                                </div>
                            </div>
                            <a
                                href={`https://app.ethos.network/profile/x/${targetUsername}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary text-sm"
                            >
                                <ExternalLink className="w-4 h-4" />
                                View Ethos
                            </a>
                        </div>

                        {/* Deadline */}
                        <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                            <Clock className="w-4 h-4" />
                            <span>
                                {isExpired
                                    ? `Ended ${formatDistanceToNow(market.deadline, { addSuffix: true })}`
                                    : `Ends ${format(market.deadline, 'PPP')} (${formatDistanceToNow(market.deadline, { addSuffix: true })})`
                                }
                            </span>
                        </div>
                    </div>

                    {/* Pool Stats */}
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4">Betting Pool</h2>

                        <div className="space-y-4">
                            {/* YES Bar */}
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="font-medium text-[var(--color-success)]">YES</span>
                                    <span className="text-[var(--color-text-muted)]">
                                        {formatEther(BigInt(market.yesPool))} tokens ({yesPercentage.toFixed(1)}%)
                                    </span>
                                </div>
                                <div className="h-3 bg-[var(--color-bg-tertiary)] rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-[var(--color-success)] to-emerald-400"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${yesPercentage}%` }}
                                        transition={{ duration: 0.5 }}
                                    />
                                </div>
                            </div>

                            {/* NO Bar */}
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="font-medium text-[var(--color-error)]">NO</span>
                                    <span className="text-[var(--color-text-muted)]">
                                        {formatEther(BigInt(market.noPool))} tokens ({noPercentage.toFixed(1)}%)
                                    </span>
                                </div>
                                <div className="h-3 bg-[var(--color-bg-tertiary)] rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-[var(--color-error)] to-rose-400"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${noPercentage}%` }}
                                        transition={{ duration: 0.5 }}
                                    />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-[var(--color-border)]">
                                <div className="flex justify-between text-sm">
                                    <span className="text-[var(--color-text-muted)]">Total Pool</span>
                                    <span className="font-semibold">{formatEther(BigInt(totalPool))} tokens</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar - Betting Panel */}
                <div className="space-y-6">
                    {/* User's Bet Status */}
                    {userBet && userBet.amount > 0 && (
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Your Bet</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-[var(--color-text-muted)]">Side</span>
                                    <span className={`font-semibold ${userBet.isYes ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                                        {userBet.isYes ? 'YES' : 'NO'}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-[var(--color-text-muted)]">Amount</span>
                                    <span className="font-semibold">{formatEther(BigInt(userBet.amount))} tokens</span>
                                </div>
                                {market.resolved && (
                                    <div className="flex justify-between">
                                        <span className="text-[var(--color-text-muted)]">Result</span>
                                        <span className={`font-semibold ${userWon ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                                            {userWon ? '🎉 Won!' : '😔 Lost'}
                                        </span>
                                    </div>
                                )}
                                {userBet.claimed && (
                                    <div className="flex items-center gap-2 text-[var(--color-success)] text-sm">
                                        <Check className="w-4 h-4" />
                                        Rewards Claimed
                                    </div>
                                )}
                            </div>

                            {canClaim && (
                                <button
                                    onClick={handleClaim}
                                    disabled={isClaiming || isConfirmingClaim}
                                    className="btn-primary w-full mt-4"
                                >
                                    {isClaiming || isConfirmingClaim ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" /> Claiming...</>
                                    ) : (
                                        'Claim Rewards 🎉'
                                    )}
                                </button>
                            )}
                        </div>
                    )}

                    {/* Betting Form */}
                    {canBet && authenticated && (
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Place Your Bet</h3>

                            {/* Side Selection */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <button
                                    onClick={() => setBetSide('yes')}
                                    className={`p-4 rounded-lg border-2 transition-all ${betSide === 'yes'
                                        ? 'border-[var(--color-success)] bg-[var(--color-success)]/10'
                                        : 'border-[var(--color-border)] hover:border-[var(--color-success)]/50'
                                        }`}
                                >
                                    <span className={`text-lg font-bold ${betSide === 'yes' ? 'text-[var(--color-success)]' : ''}`}>
                                        YES
                                    </span>
                                    <p className="text-xs text-[var(--color-text-muted)] mt-1">
                                        {yesPercentage.toFixed(0)}% odds
                                    </p>
                                </button>
                                <button
                                    onClick={() => setBetSide('no')}
                                    className={`p-4 rounded-lg border-2 transition-all ${betSide === 'no'
                                        ? 'border-[var(--color-error)] bg-[var(--color-error)]/10'
                                        : 'border-[var(--color-border)] hover:border-[var(--color-error)]/50'
                                        }`}
                                >
                                    <span className={`text-lg font-bold ${betSide === 'no' ? 'text-[var(--color-error)]' : ''}`}>
                                        NO
                                    </span>
                                    <p className="text-xs text-[var(--color-text-muted)] mt-1">
                                        {noPercentage.toFixed(0)}% odds
                                    </p>
                                </button>
                            </div>

                            {/* Amount Input */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">Amount</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={betAmount}
                                        onChange={(e) => setBetAmount(e.target.value)}
                                        min="1"
                                        className="input w-full pr-16"
                                        placeholder="Enter amount"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] text-sm">
                                        tokens
                                    </span>
                                </div>
                                <div className="flex justify-between mt-2 text-xs text-[var(--color-text-muted)]">
                                    <span>Balance: {parseFloat(balance).toFixed(2)} tokens</span>
                                    <button
                                        onClick={() => setBetAmount(balance)}
                                        className="hover:text-[var(--color-accent)]"
                                    >
                                        Max
                                    </button>
                                </div>
                            </div>

                            {/* Potential Winnings */}
                            <div className="p-3 rounded-lg bg-[var(--color-bg-secondary)] mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-[var(--color-text-muted)]">Potential Return</span>
                                    <span className="font-semibold text-[var(--color-accent)]">
                                        ~{potentialWinnings().toFixed(2)} tokens
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            {!hasSufficientBalance ? (
                                <div className="text-center p-4 rounded-lg bg-[var(--color-error)]/10 text-[var(--color-error)]">
                                    <AlertCircle className="w-5 h-5 mx-auto mb-2" />
                                    <p className="text-sm">Insufficient balance</p>
                                    <Link href="/" className="text-xs underline hover:no-underline">
                                        Get tokens from faucet
                                    </Link>
                                </div>
                            ) : (
                                <button
                                    onClick={handleBet}
                                    disabled={isBetting || isConfirmingBet}
                                    className="btn-primary w-full"
                                >
                                    {isBetting || isConfirmingBet ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" /> Placing Bet...</>
                                    ) : (
                                        `Bet ${betAmount} on ${betSide.toUpperCase()}`
                                    )}
                                </button>
                            )}
                        </div>
                    )}

                    {/* Not Authenticated */}
                    {!authenticated && canBet && (
                        <div className="card p-6 text-center">
                            <p className="text-[var(--color-text-muted)] mb-4">
                                Connect your wallet to place a bet
                            </p>
                            <Link href="/" className="btn-primary">
                                Connect Wallet
                            </Link>
                        </div>
                    )}

                    {/* Already Bet */}
                    {!canBet && !market.resolved && userBet?.amount && (
                        <div className="card p-6 text-center">
                            <Check className="w-8 h-8 mx-auto mb-2 text-[var(--color-success)]" />
                            <p className="font-medium">You've placed your bet!</p>
                            <p className="text-sm text-[var(--color-text-muted)] mt-1">
                                Wait for the market to resolve to see results.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
