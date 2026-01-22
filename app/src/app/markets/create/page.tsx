'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { useCreateMarket } from '@/hooks/useMarket';
import { searchEligibleUsers, EligibleUser } from '@/lib/ethos/eligibility';
import { generateRandomPrediction, getPredictionTypeInfo, PREDICTION_TEMPLATES } from '@/lib/ethos/predictions';
import { PredictionType, getScoreLevel } from '@/lib/ethos/types';
import { Search, Sparkles, ArrowLeft, Calendar, Target, User as UserIcon, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CreateMarketPage() {
    const { authenticated, ready } = useAuth();
    const router = useRouter();
    const { createMarket, isPending, isConfirming, isSuccess } = useCreateMarket();

    const [step, setStep] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<EligibleUser[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedUser, setSelectedUser] = useState<EligibleUser | null>(null);
    const [predictionType, setPredictionType] = useState<PredictionType>('SCORE_THRESHOLD');
    const [predictionText, setPredictionText] = useState('');
    const [threshold, setThreshold] = useState<number>(0);
    const [deadline, setDeadline] = useState('');

    // Redirect if not authenticated
    useEffect(() => {
        if (ready && !authenticated) {
            router.push('/');
        }
    }, [ready, authenticated, router]);

    // Redirect after successful creation
    useEffect(() => {
        if (isSuccess) {
            router.push('/markets');
        }
    }, [isSuccess, router]);

    // Search for eligible users
    useEffect(() => {
        const search = async () => {
            if (searchQuery.length < 2) {
                setSearchResults([]);
                return;
            }

            setIsSearching(true);
            try {
                const results = await searchEligibleUsers(searchQuery);
                setSearchResults(results);
            } catch (error) {
                console.error('Search error:', error);
            } finally {
                setIsSearching(false);
            }
        };

        const debounce = setTimeout(search, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery]);

    // Generate random prediction when user is selected
    const handleGenerateRandom = () => {
        if (!selectedUser) return;

        const prediction = generateRandomPrediction({
            displayName: selectedUser.displayName,
            score: selectedUser.score,
        });

        setPredictionType(prediction.type);
        setPredictionText(prediction.text);
        setThreshold(prediction.threshold);
        setDeadline(prediction.deadline.toISOString().split('T')[0]);
    };

    const handleSubmit = async () => {
        if (!selectedUser) return;

        // Build userkey in format: service:x.com:username:USERNAME
        const userkey = `service:x.com:username:${selectedUser.username}`;
        const deadlineDate = new Date(deadline);

        await createMarket(userkey, predictionType, predictionText, threshold, deadlineDate);
    };

    const isSubmitting = isPending || isConfirming;

    if (!ready) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent-purple)]" />
            </div>
        );
    }

    return (
        <main className="min-h-screen pb-20">
            <Navbar />

            <div className="pt-24 px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <Link href="/markets" className="inline-flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] mb-4">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Markets
                        </Link>
                        <h1 className="text-3xl font-bold">Create Prediction Market</h1>
                        <p className="text-[var(--color-text-secondary)] mt-1">
                            Create a market on an Ethos user with score 1400+
                        </p>
                    </div>

                    {/* Step Indicator */}
                    <div className="flex items-center gap-4 mb-8">
                        {[1, 2, 3].map((s) => (
                            <div key={s} className="flex items-center gap-2">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${s === step
                                        ? 'bg-[var(--color-accent-purple)] text-white'
                                        : s < step
                                            ? 'bg-[var(--color-success)] text-white'
                                            : 'bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]'
                                        }`}
                                >
                                    {s}
                                </div>
                                {s < 3 && (
                                    <div
                                        className={`w-12 h-1 rounded ${s < step ? 'bg-[var(--color-success)]' : 'bg-[var(--color-bg-tertiary)]'
                                            }`}
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Step 1: Select User */}
                    {step === 1 && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <UserIcon className="w-5 h-5 text-[var(--color-accent-purple)]" />
                                Select Target User
                            </h2>
                            <p className="text-[var(--color-text-secondary)] text-sm mb-4">
                                Only users with Ethos scores 1400+ are eligible for predictions
                            </p>

                            {/* Search Input */}
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
                                <input
                                    type="text"
                                    placeholder="Search by username or display name..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--glass-border)] rounded-xl text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-purple)] transition-colors"
                                />
                                {isSearching && (
                                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-[var(--color-accent-purple)]" />
                                )}
                            </div>

                            {/* Search Results */}
                            {searchResults.length > 0 && (
                                <div className="space-y-2 max-h-64 overflow-y-auto">
                                    {searchResults.map((user) => {
                                        const scoreInfo = getScoreLevel(user.score);
                                        return (
                                            <button
                                                key={user.id}
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setStep(2);
                                                }}
                                                className="w-full flex items-center gap-3 p-3 bg-[var(--color-bg-secondary)] rounded-lg hover:bg-[var(--color-bg-tertiary)] transition-colors text-left"
                                            >
                                                {user.avatarUrl ? (
                                                    <img src={user.avatarUrl} alt={user.displayName} className="w-10 h-10 rounded-full" />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-accent-purple)] to-[var(--color-accent-blue)] flex items-center justify-center font-bold">
                                                        {user.displayName.charAt(0)}
                                                    </div>
                                                )}
                                                <div className="flex-1">
                                                    <p className="font-medium">{user.displayName}</p>
                                                    <p className="text-sm text-[var(--color-text-muted)]">@{user.username}</p>
                                                </div>
                                                <span className={`text-sm px-2 py-1 rounded-full ${scoreInfo.className}`}>
                                                    {user.score}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {searchQuery.length >= 2 && !isSearching && searchResults.length === 0 && (
                                <p className="text-center text-[var(--color-text-muted)] py-4">
                                    No eligible users found (score must be 1400+)
                                </p>
                            )}
                        </motion.div>
                    )}

                    {/* Step 2: Choose Prediction */}
                    {step === 2 && selectedUser && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <Target className="w-5 h-5 text-[var(--color-accent-purple)]" />
                                Define Prediction
                            </h2>

                            {/* Selected User */}
                            <div className="flex items-center gap-3 p-3 bg-[var(--color-bg-secondary)] rounded-lg mb-6">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-accent-purple)] to-[var(--color-accent-blue)] flex items-center justify-center font-bold">
                                    {selectedUser.displayName.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-medium">{selectedUser.displayName}</p>
                                    <p className="text-sm text-[var(--color-text-muted)]">Score: {selectedUser.score}</p>
                                </div>
                                <button
                                    onClick={() => setStep(1)}
                                    className="ml-auto text-sm text-[var(--color-accent-purple)] hover:underline"
                                >
                                    Change
                                </button>
                            </div>

                            {/* Random Generation */}
                            <motion.button
                                onClick={handleGenerateRandom}
                                className="w-full btn-secondary flex items-center justify-center gap-2 mb-6"
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                            >
                                <Sparkles className="w-5 h-5" />
                                Generate Random Prediction
                            </motion.button>

                            {/* Prediction Type */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">Prediction Type</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {PREDICTION_TEMPLATES.map((template) => {
                                        const info = getPredictionTypeInfo(template.type);
                                        return (
                                            <button
                                                key={template.type}
                                                onClick={() => setPredictionType(template.type)}
                                                className={`p-3 rounded-lg text-left transition-colors ${predictionType === template.type
                                                    ? 'bg-[var(--color-accent-purple)] text-white'
                                                    : 'bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)]'
                                                    }`}
                                            >
                                                <span className="text-lg mr-2">{info.emoji}</span>
                                                <span className="text-sm font-medium">{info.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Prediction Text */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">Prediction Question</label>
                                <textarea
                                    value={predictionText}
                                    onChange={(e) => setPredictionText(e.target.value)}
                                    placeholder="e.g., Will their score hit 1800 by March?"
                                    rows={2}
                                    className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--glass-border)] rounded-xl text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-purple)] transition-colors resize-none"
                                />
                            </div>

                            {/* Threshold */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">Threshold Value</label>
                                <input
                                    type="number"
                                    value={threshold}
                                    onChange={(e) => setThreshold(parseInt(e.target.value) || 0)}
                                    placeholder="e.g., 1800"
                                    className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--glass-border)] rounded-xl text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-purple)] transition-colors"
                                />
                            </div>

                            {/* Deadline */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium mb-2">Resolution Deadline</label>
                                <input
                                    type="date"
                                    value={deadline}
                                    onChange={(e) => setDeadline(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--glass-border)] rounded-xl text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-purple)] transition-colors"
                                />
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setStep(1)}
                                    className="btn-secondary flex-1"
                                >
                                    Back
                                </button>
                                <motion.button
                                    onClick={() => setStep(3)}
                                    disabled={!predictionText || !deadline}
                                    className="btn-primary flex-1 disabled:opacity-50"
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.99 }}
                                >
                                    Review
                                </motion.button>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3: Review & Submit */}
                    {step === 3 && selectedUser && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-card p-6"
                        >
                            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-[var(--color-accent-purple)]" />
                                Review & Create
                            </h2>

                            <div className="space-y-4 mb-6">
                                <div className="p-4 bg-[var(--color-bg-secondary)] rounded-lg">
                                    <p className="text-sm text-[var(--color-text-muted)] mb-1">Target User</p>
                                    <p className="font-medium">{selectedUser.displayName} (@{selectedUser.username})</p>
                                </div>

                                <div className="p-4 bg-[var(--color-bg-secondary)] rounded-lg">
                                    <p className="text-sm text-[var(--color-text-muted)] mb-1">Prediction</p>
                                    <p className="font-medium">{predictionText}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-[var(--color-bg-secondary)] rounded-lg">
                                        <p className="text-sm text-[var(--color-text-muted)] mb-1">Threshold</p>
                                        <p className="font-medium">{threshold}</p>
                                    </div>
                                    <div className="p-4 bg-[var(--color-bg-secondary)] rounded-lg">
                                        <p className="text-sm text-[var(--color-text-muted)] mb-1">Deadline</p>
                                        <p className="font-medium">{new Date(deadline).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setStep(2)}
                                    className="btn-secondary flex-1"
                                    disabled={isSubmitting}
                                >
                                    Back
                                </button>
                                <motion.button
                                    onClick={handleSubmit}
                                    disabled={isSubmitting}
                                    className="btn-primary flex-1 disabled:opacity-50"
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.99 }}
                                >
                                    {isSubmitting ? (
                                        <><Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Creating...</>
                                    ) : (
                                        'Create Market'
                                    )}
                                </motion.button>
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>
        </main>
    );
}
