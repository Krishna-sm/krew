import path from "node:path"
import { fileURLToPath } from "node:url"

import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

const dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(dirname, "../..")

const webEnvDefaults = {
  API_INTERNAL_URL: "http://localhost:3001",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  NEXT_PUBLIC_API_URL: "http://localhost:3001",
  NEXT_PUBLIC_IMAGE_HOST: "",
}

const webEnvDefines = Object.fromEntries(
  Object.entries(webEnvDefaults).map(([name, fallback]) => [
    `process.env.${name}`,
    JSON.stringify(process.env[name] ?? fallback),
  ])
)

export default defineConfig({
  define: webEnvDefines,
  esbuild: {
    jsx: "automatic",
  },
  server: {
    fs: {
      allow: [rootDir],
    },
  },
  plugins: [tailwindcss()],
  optimizeDeps: {
    include: [
      "storybook/internal/core-events",
      "storybook/theming",
      "@storybook/addon-docs/blocks",
      "@storybook/addon-themes",
    ],
  },
  resolve: {
    alias: {
      "@krew/ui/globals.css": path.resolve(
        rootDir,
        "packages/ui/src/styles/globals.css"
      ),
      "@krew/ui": path.resolve(rootDir, "packages/ui/src"),
      "@krew/brand": path.resolve(rootDir, "docs/brand"),
      "@": path.resolve(rootDir, "apps/web"),
      "next/image": path.resolve(dirname, "stories/mocks/next-image.tsx"),
    },
  },
})
