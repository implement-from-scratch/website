/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
      },
    ],
  },
  eslint: {
    // Suppress ESLint warnings during build
    // The circular structure warning is a known Next.js/ESLint issue
    // and doesn't affect build functionality
    ignoreDuringBuilds: false,
    dirs: ['app', 'components', 'lib', 'config'],
  },
  // Suppress specific build warnings
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
  // Browsers ask for these fixed paths even when the page names its icons.
  async rewrites() {
    return [
      { source: '/favicon.ico', destination: '/icon' },
      { source: '/apple-touch-icon.png', destination: '/apple-icon' },
      { source: '/apple-touch-icon-precomposed.png', destination: '/apple-icon' },
    ];
  },
  experimental: {
    serverComponentsExternalPackages: ['rehype-mermaid', 'playwright', 'playwright-core'],
  },
}

module.exports = nextConfig
