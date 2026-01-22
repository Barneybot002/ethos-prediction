'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useEthosProfile } from '@/hooks/useEthosProfile';
import LoginButton from '@/components/auth/LoginButton';
import UserProfile from '@/components/auth/UserProfile';
import { TrendingUp, Trophy } from 'lucide-react';

export default function Navbar() {
    const { authenticated, ready } = useAuth();
    const { ethosScore } = useEthosProfile();

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--color-bg-primary)]/80 backdrop-blur-xl border-b border-[var(--color-border)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-secondary)] flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-lg font-bold text-[var(--color-text-primary)]">
                            Ethos<span className="text-[var(--color-accent)]">Predict</span>
                        </span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center gap-1">
                        <Link
                            href="/markets"
                            className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] transition-all"
                        >
                            Markets
                        </Link>
                        <Link
                            href="/leaderboard"
                            className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] transition-all flex items-center gap-1.5"
                        >
                            <Trophy className="w-4 h-4" />
                            Leaderboard
                        </Link>
                    </div>

                    {/* Auth Section */}
                    <div className="flex items-center gap-3">
                        {ready && !authenticated && <LoginButton />}
                        {ready && authenticated && <UserProfile ethosScore={ethosScore} />}
                    </div>
                </div>
            </div>
        </nav>
    );
}
