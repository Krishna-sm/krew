import tailwindcss from "@tailwindcss/vite"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

const dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(dirname, "../..")

export default defineConfig({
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
      "@krew/tokens": path.resolve(rootDir, "packages/tokens/src/tokens.ts"),
      "@krew/brand": path.resolve(rootDir, "docs/brand"),
      "@": path.resolve(rootDir, "apps/web"),
      "next/image": path.resolve(dirname, "stories/mocks/next-image.tsx"),
    },
  },
})
