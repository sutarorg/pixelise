import type { NextConfig } from "next";

const NOINDEX_HEADER = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const NOINDEX_SOURCES = [
  "/api/:path*",
  "/auth/:path*",
  "/admin",
  "/admin/:path*",
  "/dashboard",
  "/dashboard/:path*",
  "/studio",
  "/studio/:path*",
  "/create",
  "/create/:path*",
  "/products",
  "/products/:path*",
  "/projects",
  "/projects/:path*",
  "/videos",
  "/videos/:path*",
  "/credits",
  "/credits/:path*",
  "/purchases",
  "/purchases/:path*",
  "/settings",
  "/settings/:path*",
  "/help",
  "/help/:path*",
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: ["*.e2b.app", "**.e2b.app"],
  ...(process.env.NEXT_DEV_DEPLOYMENT_ID
    ? { deploymentId: process.env.NEXT_DEV_DEPLOYMENT_ID }
    : {}),
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [72, 75],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return NOINDEX_SOURCES.map((source) => ({
      source,
      headers: NOINDEX_HEADER,
    }));
  },
  async redirects() {
    return [
      {
        source: "/ai-creators",
        destination: "/creators",
        permanent: true,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
