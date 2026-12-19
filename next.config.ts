import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
    // Runtime uploads are served via /api/media — skip optimizer failures on 404s.
    localPatterns: [
      { pathname: "/api/media/**" },
      { pathname: "/images/**" },
      { pathname: "/logo.png" },
      { pathname: "/uploads/**" },
    ],
  },
  async rewrites() {
    // Legacy URLs saved as /uploads/... before the media API existed.
    return [
      {
        source: "/uploads/:path*",
        destination: "/api/media/:path*",
      },
    ];
  },
};

export default withNextIntl(nextConfig);
