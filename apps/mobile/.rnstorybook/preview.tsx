import type { Preview } from "@storybook/react-native"
import { colorScheme } from "nativewind"
import * as React from "react"
import { View } from "react-native"
import {
  THEME_PREFERENCES,
  type ThemePreference,
  parseThemePreference,
} from "../features/theme/theme-preference"

function ThemedCanvas({
  theme,
  children,
}: {
  theme: ThemePreference
  children: React.ReactNode
}) {
  React.useEffect(() => {
    colorScheme.set(theme)
  }, [theme])

  return <View className="flex-1 bg-bg">{children}</View>
}

const preview: Preview = {
  argTypes: {
    theme: {
      control: { type: "select" },
      options: THEME_PREFERENCES,
    },
  },
  args: { theme: "system" },
  decorators: [
    (Story, { args: { theme, ...args } }) => (
      <ThemedCanvas theme={parseThemePreference(theme)}>
        {Story({ args })}
      </ThemedCanvas>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
}

export default preview
