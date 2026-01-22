'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Users, ArrowUpRight, ExternalLink, Loader2, Check, AlertCircle, Wallet } from 'lucide-react';
import Link from 'next/link';
import { getScoreLevel, PredictionType } from '@/lib/ethos/types';
import { getPredictionTypeInfo } from '@/lib/ethos/predictions';
import { formatDistanceToNow } from 'date-fns';
import { ethosClient } from '@/lib/ethos/client';
import { useAuth } from '@/hooks/useAuth';
import { useUserBet } from '@/hooks/useMarket';
import { useTokenBalance, useTokenTransfer } from '@/hooks/useToken';
import { CONTRACT_ADDRESSES } from '@/lib/contracts/abis';
import { formatEther } from 'viem';

interface MarketCardProps {
    id: string;
    targetUser: {
        displayName: string;
        username: string;
        avatarUrl: string | null;
        score?: number;
    };
    predictionType: PredictionType;
    predictionText: string;
    deadline: Date;
    yesPool: number;
    noPool: number;
    totalBettors?: number;
    resolved?: boolean;
    result?: boolean;
}

export default function MarketCard({
    id,
    targetUser,
    predictionType,
    predictionText,
    deadline,
    yesPool,
    noPool,
    totalBettors = 0,
    resolved = false,
    result,
}: MarketCardProps) {
    const { authenticated, walletAddress } = useAuth();
    const marketIdNumber = parseInt(id);

    // Betting State
    const [isBettingMode, setIsBettingMode] = useState(false);
    const [betSide, setBetSide] = useState<'yes' | 'no'>('yes');
    const [betAmount, setBetAmount] = useState('10');

    // Hooks
    const { balance, refetch: refetchBalance } = useTokenBalance();
    const { transfer, isPending: isBetting, isConfirming: isConfirmingBet, isSuccess: betSuccess } = useTokenTransfer();
    const { bet: userBet, refetch: refetchUserBet } = useUserBet(marketIdNumber);

    const [liveScore, setLiveScore] = useState<number | null>(targetUser.score || null);
    const [isLoadingScore, setIsLoadingScore] = useState(!targetUser.score);

    // Fetch real score from Ethos API
    useEffect(() => {
        async function fetchScore() {
            if (targetUser.score) {
                setLiveScore(targetUser.score);
                return;
            }

            try {
                setIsLoadingScore(true);
                const userkey = `service:x.com:username:${targetUser.username}`;
                const scoreData = await ethosClient.getScoreByUserkey(userkey);
                setLiveScore(scoreData.score);
            } catch (error) {
                console.error(`Failed to fetch score for ${targetUser.username}:`, error);
                setLiveScore(null);
            } finally {
                setIsLoadingScore(false);
            }
        }

        fetchScore();
    }, [targetUser.username, targetUser.score]);

    useEffect(() => {
        if (betSuccess) {
            refetchBalance();
            refetchUserBet();
            setTimeout(() => {
                setIsBettingMode(false);
            }, 3000);
        }
    }, [betSuccess, refetchBalance, refetchUserBet]);

    const scoreInfo = liveScore ? getScoreLevel(liveScore) : null;
    const predictionInfo = getPredictionTypeInfo(predictionType);
    const totalPool = yesPool + noPool;
    const yesPercentage = totalPool > 0 ? (yesPool / totalPool) * 100 : 50;
    const noPercentage = totalPool > 0 ? (noPool / totalPool) * 100 : 50;
    const isExpired = new Date() > deadline;

    const potentialWinnings = () => {
        const amount = parseFloat(betAmount) || 0;
        if (amount <= 0) return 0;

        const totalPool = yesPool + noPool;
        const newTotalPool = totalPool + amount;

        if (betSide === 'yes') {
            const newYesPool = yesPool + amount;
            return (amount / newYesPool) * newTotalPool;
        } else {
            const newNoPool = noPool + amount;
            return (amount / newNoPool) * newTotalPool;
        }
    };

    const hasSufficientBalance = parseFloat(balance) >= parseFloat(betAmount);

    const handleBet = async (e: React.MouseEvent) => {
        e.stopPropagation();
        // Simply transfer tokens to the market contract address
        await transfer(CONTRACT_ADDRESSES.market, betAmount);
    };

    const toggleBettingMode = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!authenticated) return;
        setIsBettingMode(!isBettingMode);
    };

    return (
        <motion.div
            layout="position"
            transition={{ layout: { duration: 0.3, type: "spring", bounce: 0.2, stiffness: 100 } }}
            className={`card p-5 group h-full flex flex-col transition-all duration-300 ${isBettingMode ? 'border-[var(--color-accent-purple)] shadow-lg shadow-[var(--color-accent-purple)]/10' : 'hover:border-[var(--color-accent-purple)]/50'
                }`}
        >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-accent-purple)] to-[var(--color-accent-blue)] flex items-center justify-center text-white font-semibold text-sm">
                        {targetUser.displayName.charAt(0)}
                    </div>
                    <div>
                        <p className="font-semibold text-sm">{targetUser.displayName}</p>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-[var(--color-text-muted)]">@{targetUser.username}</span>
                            {isLoadingScore ? (
                                <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]">
                                    <Loader2 className="w-3 h-3 animate-spin inline" />
                                </span>
                            ) : liveScore && scoreInfo ? (
                                <span className={`text-xs px-1.5 py-0.5 rounded ${scoreInfo.className}`}>
                                    {liveScore}
                                </span>
                            ) : (
                                <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]">
                                    N/A
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <span
                    className="text-xs px-2 py-1 rounded-md"
                    style={{ backgroundColor: `${predictionInfo.color}15`, color: predictionInfo.color }}
                >
                    {predictionInfo.emoji}
                </span>
            </div>

            {/* Prediction Text */}
            <Link href={`/markets/${id}`} className="flex-grow">
                <p className="text-sm font-medium mb-4 line-clamp-2 hover:text-[var(--color-accent-purple)] transition-colors">{predictionText}</p>
            </Link>

            <AnimatePresence mode="wait">
                {!isBettingMode ? (
                    <motion.div
                        key="stats"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                    >
                        {/* Pool Visualization */}
                        <div className="mb-4">
                            <div className="flex justify-between text-xs mb-1.5">
                                <span className="text-[var(--color-success)] font-medium">YES {yesPercentage.toFixed(0)}%</span>
                                <span className="text-[var(--color-error)] font-medium">NO {noPercentage.toFixed(0)}%</span>
                            </div>
                            <div className="h-1.5 bg-[var(--color-bg-tertiary)] rounded-full overflow-hidden flex">
                                <div
                                    className="pool-yes transition-all duration-300"
                                    style={{ width: `${yesPercentage}%` }}
                                />
                                <div
                                    className="pool-no transition-all duration-300"
                                    style={{ width: `${noPercentage}%` }}
                                />
                            </div>
                            <div className="flex justify-between text-[10px] text-[var(--color-text-muted)] mt-1">
                                <span>{yesPool.toLocaleString()} EHS</span>
                                <span>{noPool.toLocaleString()} EHS</span>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)] pt-3 border-t border-[var(--color-border)]">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    {resolved ? (
                                        <span className={result ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}>
                                            {result ? 'YES' : 'NO'}
                                        </span>
                                    ) : isExpired ? (
                                        <span className="text-[var(--color-warning)]">Pending</span>
                                    ) : (
                                        formatDistanceToNow(deadline, { addSuffix: true })
                                    )}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Profile Link */}
                                <a
                                    href={`https://app.ethos.network/profile/x/${targetUser.username}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-accent-purple)] transition-colors mr-1"
                                >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    Profile
                                </a>

                                {/* Bet Button */}
                                <button
                                    onClick={toggleBettingMode}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 text-white text-xs font-semibold rounded-lg transition-all hover:scale-105 active:scale-95 ${!authenticated
                                        ? 'bg-gray-600 cursor-not-allowed opacity-70'
                                        : 'bg-[var(--color-accent-purple)] hover:bg-[var(--color-accent-blue)] shadow-md shadow-[var(--color-accent-purple)]/10'
                                        }`}
                                >
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                    {!authenticated ? 'Connect' : 'Bet'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="betting"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border)] mb-2"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {betSuccess ? (
                            <div className="py-4 text-center">
                                <Check className="w-10 h-10 text-[var(--color-success)] mx-auto mb-2" />
                                <p className="font-bold text-[var(--color-success)]">Bet Placed!</p>
                                <p className="text-xs text-[var(--color-text-muted)]">Transaction confirmed on-chain</p>
                            </div>
                        ) : (
                            <>
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Quick Bet</span>
                                    <button onClick={() => setIsBettingMode(false)} className="text-[var(--color-text-muted)] hover:text-white">
                                        <Clock className="w-4 h-4 rotate-45" />
                                    </button>
                                </div>

                                {/* YES/NO Toggle */}
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                    <button
                                        onClick={() => setBetSide('yes')}
                                        className={`py-2 rounded-xl text-xs font-bold transition-all border-2 ${betSide === 'yes' ? 'bg-[var(--color-success)]/10 border-[var(--color-success)] text-[var(--color-success)]' : 'border-transparent bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-tertiary)]/80'
                                            }`}
                                    >
                                        YES
                                    </button>
                                    <button
                                        onClick={() => setBetSide('no')}
                                        className={`py-2 rounded-xl text-xs font-bold transition-all border-2 ${betSide === 'no' ? 'bg-[var(--color-error)]/10 border-[var(--color-error)] text-[var(--color-error)]' : 'border-transparent bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-tertiary)]/80'
                                            }`}
                                    >
                                        NO
                                    </button>
                                </div>

                                {/* Amount */}
                                <div className="relative mb-3">
                                    <input
                                        type="number"
                                        value={betAmount}
                                        onChange={(e) => setBetAmount(e.target.value)}
                                        className="w-full bg-[var(--color-bg-tertiary)] border border-transparent focus:border-[var(--color-accent-purple)]/50 rounded-xl px-4 py-2 text-sm outline-none transition-all"
                                        placeholder="Amount"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[var(--color-text-muted)]">EHS</span>
                                </div>

                                {/* Potential Return */}
                                <div className="p-2.5 rounded-xl bg-[var(--color-bg-tertiary)]/50 border border-[var(--color-border)] mb-3 flex justify-between items-center">
                                    <span className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-tight">Est. Return</span>
                                    <span className="text-xs font-bold text-[var(--color-success)]">
                                        {potentialWinnings().toFixed(2)} EHS
                                    </span>
                                </div>

                                {/* Wallet Status */}
                                <div className="flex justify-between items-center mb-4 px-1">
                                    <div className="flex items-center gap-1.5 text-[10px] text-[var(--color-text-muted)]">
                                        <Wallet className="w-3 h-3" />
                                        <span>{parseFloat(balance).toFixed(2)} EHS</span>
                                    </div>
                                    {!hasSufficientBalance && (
                                        <div className="flex items-center gap-1 text-[10px] text-[var(--color-error)] font-bold">
                                            <AlertCircle className="w-3 h-3" />
                                            <span>Low Balance</span>
                                        </div>
                                    )}
                                </div>

                                {/* Action Button */}
                                <button
                                    onClick={handleBet}
                                    disabled={isBetting || isConfirmingBet || !hasSufficientBalance}
                                    className={`w-full py-2.5 font-bold rounded-xl text-xs transition-all active:scale-[0.98] disabled:opacity-50 ${betSide === 'yes' ? 'bg-[var(--color-success)] text-white shadow-lg shadow-[var(--color-success)]/20' : 'bg-[var(--color-error)] text-white shadow-lg shadow-[var(--color-error)]/20'
                                        }`}
                                >
                                    {isBetting || isConfirmingBet ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : `Confirm ${betSide.toUpperCase()} Bet`}
                                </button>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

