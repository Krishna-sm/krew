import { locales, type Locale } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import { ThemeProvider } from "@krew/ui-native/theme"
import {
  DEFAULT_THEME_ID,
  getTheme,
  listThemes,
  type ThemeMode,
  toNativeRgbVarMap,
} from "@krew/ui-shared/themes"
import type { Preview } from "@storybook/react-native"
import { colorScheme, vars } from "nativewind"
import * as React from "react"
import { useColorScheme, View } from "react-native"

import {
  parseThemeName,
  parseThemePreference,
  THEME_PREFERENCES,
  type ThemePreference,
} from "../features/theme/theme-preference"

const themeIds = listThemes().map((theme) => theme.id)

function ThemedCanvas({
  theme,
  themeId,
  children,
}: {
  theme: ThemePreference
  themeId: string
  children: React.ReactNode
}) {
  const systemScheme = useColorScheme()

  React.useEffect(() => {
    colorScheme.set(theme)
  }, [theme])

  const resolvedTheme = React.useMemo(() => getTheme(themeId), [themeId])
  const resolvedMode: ThemeMode =
    theme === "system" ? (systemScheme === "dark" ? "dark" : "light") : theme
  const themeVars = React.useMemo(
    () => vars(toNativeRgbVarMap(resolvedTheme, resolvedMode)),
    [resolvedTheme, resolvedMode]
  )

  return (
    <ThemeProvider themeId={resolvedTheme.id} mode={resolvedMode}>
      <View className="flex-1 bg-bg" style={themeVars}>
        {children}
      </View>
    </ThemeProvider>
  )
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
    themeId: {
      control: { type: "select" },
      options: themeIds,
    },
  },
  args: {
    locale: locales[0],
    theme: "system",
    themeId: DEFAULT_THEME_ID,
  },
  decorators: [
    (Story, context) => {
      const { args } = context
      const theme = (args.theme as string) || "system"
      const themeId = (args.themeId as string) || DEFAULT_THEME_ID
      const locale =
        (context.globals?.locale as Locale) ||
        (args.locale as Locale) ||
        locales[0]

      return (
        <LocalsProvider key={locale} locale={locale}>
          <ThemedCanvas
            theme={parseThemePreference(theme)}
            themeId={parseThemeName(themeId)}
          >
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
