import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  test: {
    environment: "node",
    include: ["features/**/*.test.ts"],
  },
  resolve: {
    alias: [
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
    ],
  },
})
