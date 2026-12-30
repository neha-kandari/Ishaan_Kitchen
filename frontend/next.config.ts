import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/admin",
        destination: "https://admin.ishaankitchen.com/login",
        permanent: false,
      },
      {
        source: "/admin/:path*",
        destination: "https://admin.ishaankitchen.com/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
