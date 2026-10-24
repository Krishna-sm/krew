import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  test: {
    environment: "node",
    server: {
      deps: {
        inline: ["lucide-react-native", "react-native-svg"],
      },
    },
  },
  resolve: {
    alias: {
      "react-native": path.resolve(dirname, "src/__mocks__/react-native.ts"),
      "react-native-svg": path.resolve(
        dirname,
        "src/__mocks__/react-native-svg.ts"
      ),
      "@gorhom/bottom-sheet": path.resolve(
        dirname,
        "src/__mocks__/gorhom-bottom-sheet.ts"
      ),
      "react-native-reanimated": path.resolve(
        dirname,
        "src/__mocks__/react-native-reanimated.ts"
      ),
      "expo-haptics": path.resolve(dirname, "src/__mocks__/expo-haptics.ts"),
    },
  },
})
