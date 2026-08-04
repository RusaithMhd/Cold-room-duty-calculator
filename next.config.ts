import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true, // Required for Vercel static image serving from /public
  },
};

export default nextConfig;
