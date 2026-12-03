import type { NextConfig } from "next";

const apiUrl = process.env.BUNYAN_API_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // Hide the floating "N" dev badge; compile and runtime errors still show.
  devIndicators: false,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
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
