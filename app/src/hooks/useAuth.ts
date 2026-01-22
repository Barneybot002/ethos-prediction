'use client';

import { usePrivy } from '@privy-io/react-auth';

export function useAuth() {
    const {
        ready,
        authenticated,
        user,
        login,
        logout,
        linkTwitter,
        linkWallet,
    } = usePrivy();

    // Extract Twitter info if available
    const twitterAccount = user?.linkedAccounts?.find(
        (account) => account.type === 'twitter_oauth'
    );

    // Extract wallet address
    const walletAddress = user?.wallet?.address;

    // Get display name (prioritize Twitter, then wallet)
    const displayName = twitterAccount?.username
        ? `@${twitterAccount.username}`
        : walletAddress
            ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
            : null;

    // Get avatar URL from Twitter if available
    const avatarUrl = twitterAccount?.profilePictureUrl || null;

    return {
        ready,
        authenticated,
        user,
        login,
        logout,
        linkTwitter,
        linkWallet,
        twitterAccount,
        walletAddress,
        displayName,
        avatarUrl,
        // Twitter username for Ethos API lookup
        twitterUsername: twitterAccount?.username || null,
    };
}
