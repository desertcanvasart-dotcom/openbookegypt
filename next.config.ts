import type { NextConfig } from 'next'

const isProduction = process.env.SITE_ENV === 'production'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    // Every host except production is kept out of search indexes
    // (docs/02-build-plan.md §6, "Previews and staging").
    if (isProduction) return []
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]
  },
}

export default nextConfig
