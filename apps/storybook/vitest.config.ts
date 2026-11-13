import path from "node:path"
import { fileURLToPath } from "node:url"

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig, mergeConfig } from "vitest/config"

import viteConfig from "./vite.config"

const dirname = path.dirname(fileURLToPath(import.meta.url))

function storybookProject(theme: "light" | "dark") {
  return {
    extends: true,
    plugins: [
      storybookTest({
        configDir: path.join(dirname, ".storybook"),
        storybookScript: "bun run dev",
      }),
    ],
    define: {
      "import.meta.env.VITE_STORYBOOK_THEME": JSON.stringify(theme),
    },
    test: {
      name: `storybook-${theme}`,
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: "chromium" as const }],
      },
    },
  }
}

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      passWithNoTests: true,
      projects: [
        {
          extends: true,
          test: {
            name: "scripts",
            environment: "node",
            include: ["scripts/**/*.test.ts"],
          },
        },
        storybookProject("light"),
        storybookProject("dark"),
      ],
    },
  })
)
