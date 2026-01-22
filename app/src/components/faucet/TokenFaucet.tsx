'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { useTokenBalance, useFaucet } from '@/hooks/useToken';
import { useAuth } from '@/hooks/useAuth';

export default function TokenFaucet() {
    const { authenticated } = useAuth();
    const { balance, refetch: refetchBalance } = useTokenBalance();
    const { claimFaucet, canClaim, cooldownSeconds, isPending, isConfirming, isSuccess } = useFaucet();
    const [countdown, setCountdown] = useState(0);

    // Update countdown timer
    useEffect(() => {
        setCountdown(cooldownSeconds);

        if (cooldownSeconds > 0) {
            const interval = setInterval(() => {
                setCountdown((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [cooldownSeconds]);

    // Refetch balance on success
    useEffect(() => {
        if (isSuccess) {
            refetchBalance();
        }
    }, [isSuccess, refetchBalance]);

    if (!authenticated) {
        return null;
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleClaim = async () => {
        await claimFaucet();
    };

    return (
        <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center">
                        <Droplets className="w-5 h-5 text-[var(--color-accent)]" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Token Faucet</h3>
                        <p className="text-sm text-[var(--color-text-secondary)]">
                            Get free test tokens to place bets
                        </p>
                    </div>
                </div>
            </div>

            {/* Balance Display */}
            <div className="bg-[var(--color-bg-tertiary)] rounded-xl p-4 mb-4">
                <p className="text-sm text-[var(--color-text-muted)] mb-1">Your Balance</p>
                <p className="text-2xl font-bold text-[var(--color-text-primary)]">
                    {parseFloat(balance).toLocaleString()} <span className="text-sm text-[var(--color-text-secondary)]">EHS</span>
                </p>
            </div>

            {/* Claim Button */}
            {canClaim ? (
                <motion.button
                    onClick={handleClaim}
                    disabled={isPending || isConfirming}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                >
                    {isPending || isConfirming ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            {isPending ? 'Confirming...' : 'Processing...'}
                        </>
                    ) : isSuccess ? (
                        <>
                            <CheckCircle className="w-4 h-4" />
                            Claimed 1000 EHS!
                        </>
                    ) : (
                        <>
                            <Droplets className="w-4 h-4" />
                            Claim 1000 EHS
                        </>
                    )}
                </motion.button>
            ) : (
                <div className="w-full btn-secondary flex items-center justify-center gap-2 cursor-not-allowed opacity-60">
                    <Clock className="w-4 h-4" />
                    <span>Next claim in {formatTime(countdown)}</span>
                </div>
            )}

            <p className="text-xs text-[var(--color-text-muted)] text-center mt-3">
                Claim 1000 tokens per cooldown
            </p>
        </div>
    );
}
