import path from "node:path"
import { fileURLToPath } from "node:url"

import { defineConfig } from "vitest/config"

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  test: {
    environment: "node",
    server: {
      deps: {
        inline: ["lucide-react-native", "react-native-svg", /apps\/mobile/],
      },
    },
  },
  resolve: {
    alias: [
      {
        find: /.*apps\/mobile\/lib\/brand.*/,
        replacement: path.resolve(dirname, "src/__mocks__/brand.ts"),
      },
      {
        find: /\.(png|jpg|jpeg|gif|webp)$/,
        replacement: path.resolve(dirname, "src/__mocks__/file-mock.ts"),
      },
      {
        find: "react-native",
        replacement: path.resolve(dirname, "src/__mocks__/react-native.ts"),
      },
      {
        find: "react-native-svg",
        replacement: path.resolve(dirname, "src/__mocks__/react-native-svg.ts"),
      },
      {
        find: "@gorhom/bottom-sheet",
        replacement: path.resolve(
          dirname,
          "src/__mocks__/gorhom-bottom-sheet.ts"
        ),
      },
      {
        find: "react-native-reanimated",
        replacement: path.resolve(
          dirname,
          "src/__mocks__/react-native-reanimated.ts"
        ),
      },
      {
        find: "react-native-worklets",
        replacement: path.resolve(
          dirname,
          "src/__mocks__/react-native-worklets.ts"
        ),
      },
      {
        find: "react-native-gesture-handler",
        replacement: path.resolve(
          dirname,
          "src/__mocks__/react-native-gesture-handler.ts"
        ),
      },
      {
        find: "expo-haptics",
        replacement: path.resolve(dirname, "src/__mocks__/expo-haptics.ts"),
      },
      {
        find: "expo-image",
        replacement: path.resolve(dirname, "src/__mocks__/expo-image.ts"),
      },
    ],
  },
})
