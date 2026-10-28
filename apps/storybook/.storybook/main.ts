import type { StorybookConfig } from "@storybook/react-vite"

const config: StorybookConfig = {
  stories: [
    "../stories/**/*.mdx",
    "../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    {
      directory: "../../web",
      files: "!(node_modules|.next)/**/*.mdx",
    },
    {
      directory: "../../web",
      files: "!(node_modules|.next)/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    },
  ],
  staticDirs: ["../../web/public"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
    "@storybook/addon-themes",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
}

export default config
