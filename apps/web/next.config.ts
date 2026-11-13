import path from "node:path"

import { createWebEnv } from "@krew/env/web"
import type { NextConfig } from "next"

const env = createWebEnv({
  API_INTERNAL_URL: process.env.API_INTERNAL_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_IMAGE_HOST: process.env.NEXT_PUBLIC_IMAGE_HOST,
})

const nextConfig: NextConfig = {
  rewrites: async () => [
    {
      source: "/api/:path*",
      destination: `${env.API_INTERNAL_URL}/api/:path*`,
    },
  ],
  output: "standalone",
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: env.NEXT_PUBLIC_IMAGE_HOST
      ? [{ protocol: "https", hostname: env.NEXT_PUBLIC_IMAGE_HOST }]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
