import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "features/**/*.test.ts",
      "lib/**/*.test.ts",
      "app/**/*.test.ts",
      "hooks/**/*.test.ts",
    ],
    env: {
      EXPO_PUBLIC_API_URL: "http://localhost:3001",
      EXPO_PUBLIC_STORYBOOK: "false",
    },
    server: {
      deps: {
        inline: ["@better-auth/expo"],
      },
    },
  },
  resolve: {
    alias: [
      {
        find: "@",
        replacement: path.resolve(dirname, "."),
      },
      {
        find: "react-native",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/react-native.ts"
        ),
      },
      {
        find: "@react-native-community/netinfo",
        replacement: path.resolve(dirname, "src/__mocks__/netinfo.ts"),
      },
      {
        find: "expo-secure-store",
        replacement: path.resolve(dirname, "src/__mocks__/secure-store.ts"),
      },
      {
        find: "expo-constants",
        replacement: path.resolve(dirname, "src/__mocks__/expo-constants.ts"),
      },
      {
        find: "expo-linking",
        replacement: path.resolve(dirname, "src/__mocks__/expo-linking.ts"),
      },
    ],
  },
})
