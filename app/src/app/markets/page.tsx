'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import MarketCard from '@/components/markets/MarketCard';
import { useAuth } from '@/hooks/useAuth';
import { PredictionType } from '@/lib/ethos/types';
import { Search, Plus, Sparkles, TrendingUp, Target, ThumbsUp, Users, Zap } from 'lucide-react';
import Link from 'next/link';

// Mock markets - scores will be fetched live from Ethos API
const MOCK_MARKETS = [
    {
        id: '1',
        targetUser: {
            displayName: 'Vitalik Buterin',
            username: 'VitalikButerin',
            avatarUrl: null,
        },
        predictionType: 'SCORE_THRESHOLD' as PredictionType,
        predictionText: "Will Vitalik Buterin's score hit 2000 by March 1st?",
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        yesPool: 5000,
        noPool: 3200,
        totalBettors: 42,
    },
    {
        id: '2',
        targetUser: {
            displayName: 'Punk6529',
            username: 'punk6529',
            avatarUrl: null,
        },
        predictionType: 'SCORE_CHANGE' as PredictionType,
        predictionText: "Will punk6529's score increase by 100+ in 14 days?",
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        yesPool: 2800,
        noPool: 4100,
        totalBettors: 28,
    },
    {
        id: '3',
        targetUser: {
            displayName: 'Cobie',
            username: 'coaborin',
            avatarUrl: null,
        },
        predictionType: 'REVIEW_VOTES' as PredictionType,
        predictionText: "Will Cobie's next review get >20 upvotes?",
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        yesPool: 1500,
        noPool: 1800,
        totalBettors: 15,
    },
    {
        id: '4',
        targetUser: {
            displayName: 'DegenSpartan',
            username: 'DegenSpartan',
            avatarUrl: null,
        },
        predictionType: 'VOUCH_COUNT' as PredictionType,
        predictionText: 'Will DegenSpartan receive 5+ vouches this week?',
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        yesPool: 900,
        noPool: 1200,
        totalBettors: 9,
    },
    {
        id: '5',
        targetUser: {
            displayName: 'Hsaka',
            username: 'HsakaTrades',
            avatarUrl: null,
        },
        predictionType: 'SCORE_THRESHOLD' as PredictionType,
        predictionText: "Will Hsaka's score hit 1800 by next week?",
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        yesPool: 3400,
        noPool: 2100,
        totalBettors: 31,
    },
    {
        id: '6',
        targetUser: {
            displayName: 'Ansem',
            username: 'blknoiz06',
            avatarUrl: null,
        },
        predictionType: 'REVIEW_VOTES' as PredictionType,
        predictionText: "Will Ansem's next review get >15 upvotes?",
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        yesPool: 2200,
        noPool: 1900,
        totalBettors: 22,
    },
    {
        id: '7',
        targetUser: {
            displayName: 'Hasu',
            username: 'hasufl',
            avatarUrl: null,
        },
        predictionType: 'SCORE_CHANGE' as PredictionType,
        predictionText: "Will Hasu's score drop by 50+ points in 30 days?",
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        yesPool: 800,
        noPool: 3500,
        totalBettors: 18,
    },
    {
        id: '8',
        targetUser: {
            displayName: 'Tetranode',
            username: 'Tetranode',
            avatarUrl: null,
        },
        predictionType: 'VOUCH_COUNT' as PredictionType,
        predictionText: 'Will Tetranode receive 3+ vouches this week?',
        deadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        yesPool: 1100,
        noPool: 900,
        totalBettors: 12,
    },
    {
        id: '9',
        targetUser: {
            displayName: 'Loomdart',
            username: 'loomdart',
            avatarUrl: null,
        },
        predictionType: 'SLASH_EVENT' as PredictionType,
        predictionText: 'Will loomdart get slashed in the next 48 hours?',
        deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        yesPool: 400,
        noPool: 2800,
        totalBettors: 14,
    },
    {
        id: '10',
        targetUser: {
            displayName: 'Arthur Hayes',
            username: 'CryptoHayes',
            avatarUrl: null,
        },
        predictionType: 'SCORE_THRESHOLD' as PredictionType,
        predictionText: "Will Arthur Hayes break 2000 score by end of month?",
        deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        yesPool: 4200,
        noPool: 2800,
        totalBettors: 38,
    },
    {
        id: '11',
        targetUser: {
            displayName: 'GCR',
            username: 'GiganticRebirth',
            avatarUrl: null,
        },
        predictionType: 'REVIEW_VOTES' as PredictionType,
        predictionText: "Will GCR's next review get >25 upvotes?",
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        yesPool: 1800,
        noPool: 2400,
        totalBettors: 19,
    },
    {
        id: '12',
        targetUser: {
            displayName: 'Pentoshi',
            username: 'Pentosh1',
            avatarUrl: null,
        },
        predictionType: 'SCORE_CHANGE' as PredictionType,
        predictionText: "Will Pentoshi's score increase by 150+ in 21 days?",
        deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        yesPool: 1500,
        noPool: 2100,
        totalBettors: 16,
    },
    {
        id: '13',
        targetUser: {
            displayName: 'Raoul Pal',
            username: 'RaoulGMI',
            avatarUrl: null,
        },
        predictionType: 'SCORE_THRESHOLD' as PredictionType,
        predictionText: "Will Raoul Pal's score hit 1900 by February?",
        deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        yesPool: 3100,
        noPool: 2700,
        totalBettors: 29,
    },
    {
        id: '14',
        targetUser: {
            displayName: 'Willy Woo',
            username: 'woonomic',
            avatarUrl: null,
        },
        predictionType: 'VOUCH_COUNT' as PredictionType,
        predictionText: 'Will Willy Woo receive 4+ vouches this week?',
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        yesPool: 950,
        noPool: 1150,
        totalBettors: 11,
    },
    {
        id: '15',
        targetUser: {
            displayName: 'Balaji',
            username: 'balajis',
            avatarUrl: null,
        },
        predictionType: 'SLASH_EVENT' as PredictionType,
        predictionText: 'Will Balaji get slashed in the next 72 hours?',
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        yesPool: 200,
        noPool: 4100,
        totalBettors: 21,
    },
    {
        id: '16',
        targetUser: {
            displayName: 'PlanB',
            username: '100trillionUSD',
            avatarUrl: null,
        },
        predictionType: 'SCORE_CHANGE' as PredictionType,
        predictionText: "Will PlanB's score increase by 200+ in 30 days?",
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        yesPool: 1900,
        noPool: 2300,
        totalBettors: 20,
    },
    {
        id: '17',
        targetUser: {
            displayName: 'CryptoCobain',
            username: 'CryptoCobain',
            avatarUrl: null,
        },
        predictionType: 'REVIEW_VOTES' as PredictionType,
        predictionText: "Will CryptoCobain's next review get >30 upvotes?",
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        yesPool: 1400,
        noPool: 2000,
        totalBettors: 17,
    },
    {
        id: '18',
        targetUser: {
            displayName: 'Zhu Su',
            username: 'zaborin',
            avatarUrl: null,
        },
        predictionType: 'SCORE_THRESHOLD' as PredictionType,
        predictionText: "Will Zhu Su's score hit 1500 by next month?",
        deadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
        yesPool: 2600,
        noPool: 3400,
        totalBettors: 33,
    },
    {
        id: '19',
        targetUser: {
            displayName: 'Krillin',
            username: 'Krillin',
            avatarUrl: null,
        },
        predictionType: 'VOUCH_COUNT' as PredictionType,
        predictionText: 'Will Krillin receive 6+ vouches in 10 days?',
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        yesPool: 700,
        noPool: 1000,
        totalBettors: 8,
    },
    {
        id: '20',
        targetUser: {
            displayName: 'Autism Capital',
            username: 'AutismCapital',
            avatarUrl: null,
        },
        predictionType: 'SCORE_CHANGE' as PredictionType,
        predictionText: "Will Autism Capital's score drop by 100+ points in 14 days?",
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        yesPool: 600,
        noPool: 2900,
        totalBettors: 15,
    },
    {
        id: '21',
        targetUser: {
            displayName: 'Crypto Kaduna',
            username: 'CryptoKaduna',
            avatarUrl: null,
        },
        predictionType: 'REVIEW_VOTES' as PredictionType,
        predictionText: "Will Crypto Kaduna's next review get >10 upvotes?",
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        yesPool: 850,
        noPool: 650,
        totalBettors: 10,
    },
];

type FilterType = 'all' | 'SCORE_THRESHOLD' | 'SCORE_CHANGE' | 'REVIEW_VOTES' | 'VOUCH_COUNT' | 'SLASH_EVENT';

const FILTER_OPTIONS: { key: FilterType; label: string; icon: React.ElementType }[] = [
    { key: 'all', label: 'All Markets', icon: TrendingUp },
    { key: 'SCORE_THRESHOLD', label: 'Score Target', icon: Target },
    { key: 'SCORE_CHANGE', label: 'Score Change', icon: TrendingUp },
    { key: 'REVIEW_VOTES', label: 'Review Votes', icon: ThumbsUp },
    { key: 'VOUCH_COUNT', label: 'Vouches', icon: Users },
    { key: 'SLASH_EVENT', label: 'Slash Events', icon: Zap },
];

export default function MarketsPage() {
    const { authenticated } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');

    // Filter markets based on search and prediction type
    const filteredMarkets = MOCK_MARKETS.filter((market) => {
        const matchesSearch =
            market.targetUser.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            market.targetUser.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
            market.predictionText.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesFilter = activeFilter === 'all' || market.predictionType === activeFilter;

        return matchesSearch && matchesFilter;
    });

    return (
        <main className="min-h-screen pb-20">
            <Navbar />

            <div className="pt-24 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold">Prediction Markets</h1>
                            <p className="text-[var(--color-text-secondary)] mt-1 text-sm">
                                {filteredMarkets.length} active markets • Live scores from Ethos API
                            </p>
                        </div>

                        {authenticated && (
                            <Link href="/markets/create">
                                <motion.button
                                    className="btn-primary flex items-center gap-2"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <Plus className="w-4 h-4" />
                                    Create Market
                                </motion.button>
                            </Link>
                        )}
                    </div>

                    {/* Search */}
                    <div className="mb-6">
                        <div className="relative max-w-md">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
                            <input
                                type="text"
                                placeholder="Search markets..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-11 pr-4 py-3"
                            />
                        </div>
                    </div>

                    {/* Prediction Type Filters */}
                    <div className="mb-8 overflow-x-auto pb-2">
                        <div className="flex gap-2 min-w-max">
                            {FILTER_OPTIONS.map((option) => {
                                const Icon = option.icon;
                                const isActive = activeFilter === option.key;
                                return (
                                    <button
                                        key={option.key}
                                        onClick={() => setActiveFilter(option.key)}
                                        className={`filter-pill flex items-center gap-2 ${isActive ? 'filter-pill-active' : 'filter-pill-inactive'
                                            }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {option.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Markets Grid */}
                    {filteredMarkets.length > 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filteredMarkets.map((market, index) => (
                                <motion.div
                                    key={market.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.03 }}
                                >
                                    <MarketCard {...market} />
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[var(--color-bg-tertiary)] flex items-center justify-center">
                                <Sparkles className="w-7 h-7 text-[var(--color-text-muted)]" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">No markets found</h3>
                            <p className="text-[var(--color-text-secondary)] text-sm mb-6">
                                {searchQuery ? 'Try a different search term' : 'Be the first to create a prediction!'}
                            </p>
                            {authenticated && (
                                <Link href="/markets/create">
                                    <motion.button
                                        className="btn-primary"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        Create Market
                                    </motion.button>
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
