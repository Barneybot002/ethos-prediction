'use client';

import { useAuth } from '@/hooks/useAuth';
import { useEthosProfile } from '@/hooks/useEthosProfile';
import Navbar from '@/components/layout/Navbar';
import LoginButton from '@/components/auth/LoginButton';
import { motion } from 'framer-motion';
import { Users, Zap, Trophy, ArrowRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import TokenFaucet from '@/components/faucet/TokenFaucet';

export default function Home() {
  const { authenticated, ready } = useAuth();
  const { isEthosUser, ethosScore, isLoading, ethosUser } = useEthosProfile();

  return (
    <main className="min-h-screen">
      <Navbar />

      {/* Hero Section - LARGER */}
      <section className="pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Built on Ethos Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/20 text-[var(--color-accent)] text-sm font-medium mb-8">
              Built on Ethos Network
            </div>

            {/* HUGE EthosPredict Logo */}
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold mb-6 tracking-tight">
              <span className="text-[var(--color-text-primary)]">Ethos</span>
              <span className="text-[var(--color-accent)]">Predict</span>
            </h1>

            <p className="text-xl sm:text-2xl text-[var(--color-text-secondary)] max-w-3xl mx-auto mb-10 leading-relaxed">
              Stake test tokens on Ethos credibility outcomes.
              <br className="hidden sm:block" />
              Will they hit their target score? Place your prediction.
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            {!authenticated && ready && <LoginButton />}
            {authenticated && (
              <Link href="/markets">
                <motion.button
                  className="btn-primary flex items-center gap-2 text-lg px-8 py-3"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Explore Markets
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
            )}
            <Link href="/markets">
              <motion.button
                className="btn-secondary flex items-center gap-2 text-lg px-8 py-3"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Trophy className="w-5 h-5" />
                View Markets
              </motion.button>
            </Link>
          </motion.div>

          {/* Ethos Profile Status */}
          {authenticated && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-12"
            >
              {isEthosUser ? (
                <div className="inline-flex items-center gap-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] px-6 py-4 rounded-2xl">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-success)]/20 flex items-center justify-center">
                    <span className="text-[var(--color-success)] text-xl">✓</span>
                  </div>
                  <div className="text-left">
                    <p className="text-lg font-semibold text-[var(--color-text-primary)]">
                      Welcome, {ethosUser?.username || 'Ethos User'}
                    </p>
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      Credibility Score: <strong className="text-[var(--color-accent)] text-lg">{ethosScore}</strong>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="inline-flex items-center gap-3 bg-[var(--color-bg-secondary)] border border-[var(--color-warning)]/30 px-5 py-3 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-[var(--color-warning)]" />
                  <span className="text-sm text-[var(--color-text-secondary)]">
                    No Ethos profile found.{' '}
                    <a
                      href="https://app.ethos.network"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--color-accent)] hover:underline"
                    >
                      Create one →
                    </a>
                  </span>
                </div>
              )}

              {/* Faucet under status */}
              <div className="max-w-md mx-auto mt-8">
                <TokenFaucet />
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 border-y border-[var(--color-border)] bg-[var(--color-bg-secondary)]/50">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)]">12</p>
              <p className="text-sm text-[var(--color-text-muted)]">Active Markets</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)]">47.2K</p>
              <p className="text-sm text-[var(--color-text-muted)]">Tokens Staked</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)]">284</p>
              <p className="text-sm text-[var(--color-text-muted)]">Predictions Made</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-center mb-12"
          >
            How It Works
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Users,
                title: 'Pick a Target',
                description: 'Choose from Ethos users with scores 1400+. High reputation, high stakes.',
              },
              {
                icon: Zap,
                title: 'Make Your Prediction',
                description: 'Score targets, review votes, vouch counts. Bet YES or NO with test tokens.',
              },
              {
                icon: Trophy,
                title: 'Win Rewards',
                description: 'Correct predictions win a share of the pool. Climb the leaderboard.',
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card p-6"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center mb-5">
                  <feature.icon className="w-6 h-6 text-[var(--color-accent)]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-[var(--color-text-secondary)]">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Prediction Types */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--color-bg-secondary)]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-3">Prediction Types</h2>
            <p className="text-[var(--color-text-secondary)]">Multiple ways to predict reputation changes</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { emoji: '🎯', title: 'Score Target', example: "Will score hit 1800?" },
              { emoji: '📈', title: 'Score Change', example: "+100 points in 7 days?" },
              { emoji: '👍', title: 'Review Votes', example: ">15 upvotes on next review?" },
              { emoji: '🤝', title: 'Vouch Count', example: "5+ vouches this week?" },
              { emoji: '⚡', title: 'Slash Events', example: "Get slashed in 48h?" },
              { emoji: '🎲', title: 'Random Picks', example: "Auto-generated predictions" },
            ].map((type, index) => (
              <motion.div
                key={type.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="card p-5 flex items-center gap-4"
              >
                <div className="text-3xl">{type.emoji}</div>
                <div>
                  <h3 className="font-semibold">{type.title}</h3>
                  <p className="text-sm text-[var(--color-text-muted)]">{type.example}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-[var(--color-border)]">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-sm text-[var(--color-text-muted)]">
            Base Sepolia Testnet • Powered by Ethos Network API • Test tokens only
          </p>
        </div>
      </footer>
    </main>
  );
}
