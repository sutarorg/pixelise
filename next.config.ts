import type { NextConfig } from "next";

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
};

export default nextConfig;
