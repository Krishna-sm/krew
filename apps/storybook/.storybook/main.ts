import type { StorybookConfig } from "@storybook/react-vite"
import remarkGfm from "remark-gfm"

const config: StorybookConfig = {
  stories: [
    "../stories/**/*.mdx",
    {
      directory: "../../../packages/ui/src",
      files: "**/*.mdx",
    },
    {
      directory: "../../../packages/ui/src",
      files: "**/*.stories.@(ts|tsx)",
    },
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
    {
      name: "@storybook/addon-docs",
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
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
