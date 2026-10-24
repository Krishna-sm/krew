import type { StorybookConfig } from "@storybook/react-native"

const main: StorybookConfig = {
  stories: [
    "../features/**/storybook/*.stories.?(ts|tsx)",
    "../../../packages/ui-native/src/**/*.stories.?(ts|tsx)",
  ],
  deviceAddons: [
    "@storybook/addon-ondevice-controls",
    "@storybook/addon-ondevice-actions",
  ],
}

export default main
