import type { NextConfig } from "next";

function normalizeApiBaseUrl(value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return "";

  return trimmed
    .replace(/\/+$/, "")
    .replace(/\/api$/i, "")
    .replace(/\/+$/, "");
}

const configuredApiUrl = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_URL,
);

if (process.env.VERCEL && !configuredApiUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_URL must be set in Vercel before building PixelMart Client.",
  );
}

const apiUrl = configuredApiUrl || "http://localhost:5000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        source: "/products",
        destination: "/explore",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
