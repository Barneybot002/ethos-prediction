'use client';

import { PrivyProvider } from '@privy-io/react-auth';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { baseSepolia } from 'viem/chains';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { injected } from 'wagmi/connectors';

const wagmiConfig = createConfig({
    chains: [baseSepolia],
    ssr: true,
    transports: {
        [baseSepolia.id]: http(process.env.NEXT_PUBLIC_RPC_URL || 'https://sepolia.base.org'),
    },
    connectors: [
        injected({ shimDisconnect: true }),
    ],
});

export default function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(() => new QueryClient());

    return (
        <QueryClientProvider client={queryClient}>
            <WagmiProvider config={wagmiConfig}>
                <PrivyProvider
                    appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID || ''}
                    config={{
                        appearance: {
                            theme: 'dark',
                            accentColor: '#6366F1',
                            logo: '/logo.svg',
                        },
                        // Wallet-only login (removed Twitter)
                        loginMethods: ['wallet'],
                        embeddedWallets: {
                            ethereum: {
                                createOnLogin: 'users-without-wallets',
                            },
                        },
                        defaultChain: baseSepolia,
                        supportedChains: [baseSepolia],
                    }}
                >
                    {children}
                </PrivyProvider>
            </WagmiProvider>
        </QueryClientProvider>
    );
}
