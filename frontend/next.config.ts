import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "ishaan-kitchen-backend.netlify.app" },
    ],
  },
};

export default nextConfig;
