import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  // Production builds write here so `next build` never deletes a live `.next`
  // folder out from under `next start` (that rmdir fails with ENOTEMPTY).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Keep HTML from being served stale for a year after a rebuild.
  // Hashed /_next/static files keep Next's own immutable cache. A custom
  // Cache-Control header on those files breaks the build.
  expireTime: 60,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/((?!_next/).*)",
        headers: [
          { key: "Cache-Control", value: "private, no-cache, no-store, max-age=0, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
