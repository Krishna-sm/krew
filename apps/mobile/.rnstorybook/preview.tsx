import { locales, type Locale } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import type { Preview } from "@storybook/react-native"
import { colorScheme } from "nativewind"
import * as React from "react"
import { View } from "react-native"

import {
  parseThemePreference,
  THEME_PREFERENCES,
  type ThemePreference,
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
    locale: {
      control: { type: "select" },
      options: locales,
    },
    theme: {
      control: { type: "select" },
      options: THEME_PREFERENCES,
    },
  },
  args: {
    locale: locales[0],
    theme: "system",
  },
  decorators: [
    (Story, context) => {
      const { args } = context
      const theme = (args.theme as string) || "system"
      const locale =
        (context.globals?.locale as Locale) ||
        (args.locale as Locale) ||
        locales[0]

      return (
        <LocalsProvider key={locale} locale={locale}>
          <ThemedCanvas theme={parseThemePreference(theme)}>
            {Story({ args })}
          </ThemedCanvas>
        </LocalsProvider>
      )
    },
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
