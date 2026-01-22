'use client';

import { useAuth } from '@/hooks/useAuth';
import { Wallet } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginButton() {
    const { ready, authenticated, login } = useAuth();

    if (!ready) {
        return (
            <div className="btn-primary opacity-50 cursor-wait flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Loading...
            </div>
        );
    }

    if (authenticated) {
        return null;
    }

    return (
        <motion.button
            onClick={login}
            className="btn-primary flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
        >
            <Wallet className="w-5 h-5" />
            Connect Wallet
        </motion.button>
    );
}
