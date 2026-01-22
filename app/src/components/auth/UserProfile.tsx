'use client';

import { useAuth } from '@/hooks/useAuth';
import { useEthosProfile } from '@/hooks/useEthosProfile';
import { LogOut, User, Wallet, ChevronDown, ExternalLink } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getScoreLevel } from '@/lib/ethos/types';

interface UserProfileProps {
    ethosScore?: number | null;
}

export default function UserProfile({ ethosScore }: UserProfileProps) {
    const { ready, authenticated, walletAddress, logout } = useAuth();
    const { ethosUser, isEthosUser } = useEthosProfile();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (!ready || !authenticated) {
        return null;
    }

    // Display Ethos username with @ if available, otherwise wallet address
    const displayName = isEthosUser && ethosUser?.username
        ? `@${ethosUser.username}`
        : walletAddress
            ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
            : 'Unknown';

    const avatarUrl = ethosUser?.avatarUrl || null;
    const scoreInfo = ethosScore ? getScoreLevel(ethosScore) : null;

    return (
        <div className="relative" ref={dropdownRef}>
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] px-4 py-2 rounded-xl hover:border-[var(--color-accent)] transition-all"
                whileHover={{ scale: 1.01 }}
            >
                {/* Avatar */}
                {avatarUrl ? (
                    <img
                        src={avatarUrl}
                        alt="Profile"
                        className="w-8 h-8 rounded-full border border-[var(--color-border)]"
                    />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-secondary)] flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                    </div>
                )}

                {/* Name and Score */}
                <div className="text-left hidden sm:block">
                    <p className="font-medium text-[var(--color-text-primary)] text-sm">{displayName}</p>
                    {ethosScore !== null && ethosScore !== undefined && scoreInfo && (
                        <span className={`text-xs ${scoreInfo.className}`}>
                            {ethosScore} pts
                        </span>
                    )}
                </div>

                <ChevronDown className={`w-4 h-4 text-[var(--color-text-secondary)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </motion.button>

            {/* Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-72 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-xl py-2 z-50 shadow-xl"
                    >
                        {/* User Info */}
                        <div className="px-4 py-3 border-b border-[var(--color-border)]">
                            <div className="flex items-center gap-3">
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt="Profile" className="w-10 h-10 rounded-full" />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-secondary)] flex items-center justify-center">
                                        <User className="w-5 h-5 text-white" />
                                    </div>
                                )}
                                <div>
                                    <p className="font-semibold text-[var(--color-text-primary)]">{displayName}</p>
                                    {isEthosUser && ethosScore && scoreInfo && (
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${scoreInfo.className}`}>
                                            {scoreInfo.label} • {ethosScore}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Wallet Address */}
                        {walletAddress && (
                            <div className="px-4 py-3 border-b border-[var(--color-border)]">
                                <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
                                    <Wallet className="w-4 h-4" />
                                    <span className="text-sm font-mono">
                                        {walletAddress.slice(0, 8)}...{walletAddress.slice(-6)}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Ethos Profile Link */}
                        {isEthosUser && ethosUser?.username && (
                            <a
                                href={`https://app.ethos.network/profile/x/${ethosUser.username}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full px-4 py-3 flex items-center gap-3 text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-accent)] transition-colors"
                            >
                                <ExternalLink className="w-4 h-4" />
                                View Ethos Profile
                            </a>
                        )}

                        {/* Sign Out */}
                        <button
                            onClick={() => {
                                logout();
                                setIsOpen(false);
                            }}
                            className="w-full px-4 py-3 flex items-center gap-3 text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-error)] transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            Disconnect Wallet
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
