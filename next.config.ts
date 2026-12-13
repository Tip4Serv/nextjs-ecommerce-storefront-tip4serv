
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  serverExternalPackages: ["gamedig"],

  experimental: {
    typedRoutes: true,
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.tip4serv.com",
      },
      {
        protocol: "https",
        hostname: "cdn.z9y7-tip4serv.com",
      },
    ],
  },
};

export default nextConfig;
