import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  experimental: {
    agentUpgrade: "security",
  },
}

export default nextConfig
