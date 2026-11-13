import path from "node:path"
import { fileURLToPath } from "node:url"

import { defineConfig } from "vitest/config"

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  define: {
    __DEV__: true,
  },
  test: {
    environment: "node",
    include: [
      "features/**/*.test.ts*",
      "lib/**/*.test.ts*",
      "hooks/**/*.test.ts*",
      "components/**/*.test.ts*",
    ],
    env: {
      EXPO_PUBLIC_API_URL: "http://localhost:3001",
      EXPO_PUBLIC_STORYBOOK: "false",
    },
    server: {
      deps: {
        inline: [
          "@better-auth/expo",
          "lucide-react-native",
          "react-native-safe-area-context",
        ],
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
        find: /\.(png|jpg|jpeg|gif|webp)$/,
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/file-mock.ts"
        ),
      },
      {
        find: "react-native",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/react-native.ts"
        ),
      },
      {
        find: "react-native-svg",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/react-native-svg.ts"
        ),
      },
      {
        find: "react-native-reanimated",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/react-native-reanimated.ts"
        ),
      },
      {
        find: "@gorhom/bottom-sheet",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/gorhom-bottom-sheet.ts"
        ),
      },
      {
        find: "react-native-worklets",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/react-native-worklets.ts"
        ),
      },
      {
        find: "react-native-gesture-handler",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/react-native-gesture-handler.ts"
        ),
      },
      {
        find: "expo-haptics",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/expo-haptics.ts"
        ),
      },
      {
        find: "expo-image",
        replacement: path.resolve(
          dirname,
          "../../packages/ui-native/src/__mocks__/expo-image.ts"
        ),
      },
      {
        find: "@react-native-async-storage/async-storage",
        replacement: path.resolve(dirname, "src/__mocks__/async-storage.ts"),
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
        find: "expo-application",
        replacement: path.resolve(dirname, "src/__mocks__/expo-application.ts"),
      },
      {
        find: "expo-linking",
        replacement: path.resolve(dirname, "src/__mocks__/expo-linking.ts"),
      },
      {
        find: "expo-router/native-tabs",
        replacement: path.resolve(
          dirname,
          "src/__mocks__/expo-router-native-tabs.ts"
        ),
      },
    ],
  },
})
