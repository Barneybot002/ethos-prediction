import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow external images
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pbs.twimg.com',
        pathname: '/profile_images/**',
      },
      {
        protocol: 'https',
        hostname: '*.ethos.network',
        pathname: '/**',
      },
    ],
  },
  // Turbopack configuration
  serverExternalPackages: [
    '@solana/kit',
    '@solana-program/memo',
    '@solana-program/system',
    '@solana-program/token',
  ],
  // Webpack configuration as fallback for production build
  webpack: (config) => {
    config.externals = config.externals || [];
    config.externals.push({
      '@solana/kit': 'commonjs @solana/kit',
      '@solana-program/memo': 'commonjs @solana-program/memo',
      '@solana-program/system': 'commonjs @solana-program/system',
      '@solana-program/token': 'commonjs @solana-program/token',
    });
    return config;
  },
};

export default nextConfig;
