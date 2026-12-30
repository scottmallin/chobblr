import type { NextConfig } from 'next';

// Static files only: Electron serves them, so there is no Next.js server in the product.
const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  devIndicators: false,
  // Stop Next.js writing its own instructions for coding agents into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
