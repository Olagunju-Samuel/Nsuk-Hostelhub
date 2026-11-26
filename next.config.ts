import type { NextConfig } from 'next'
const nextConfig: NextConfig = {
  serverExternalPackages: ['mysql2'],
  typescript: {
    ignoreBuildErrors: false,
  },
  // Keep the worker count small for serverless builds.
  enablePrerenderSourceMaps: false,
  experimental: {
    // Caps static build workers to lower peak memory.
    cpus: 2,
  },
}

export default nextConfig
