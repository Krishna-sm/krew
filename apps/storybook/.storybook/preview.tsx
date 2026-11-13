import { locales, type Locale } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import { colors, fonts, radius } from "@krew/ui-shared/tokens"
import {
  DocsContainer,
  type DocsContainerProps,
} from "@storybook/addon-docs/blocks"
import { withThemeByClassName } from "@storybook/addon-themes"
import type { Preview } from "@storybook/react-vite"
import { useEffect, useState } from "react"
import { GLOBALS_UPDATED } from "storybook/internal/core-events"
import { addons, useGlobals } from "storybook/preview-api"
import { create } from "storybook/theming"

import "./globals.css"
import "./preview.css"

const krewLightTheme = create({
  base: "light",
  colorPrimary: colors.brand.light,
  colorSecondary: colors["brand-strong"].light,

  // UI
  appBg: colors.bg.light,
  appContentBg: colors.surface.light,
  appPreviewBg: colors.bg.light,
  appBorderColor: colors.border.light,
  appBorderRadius: radius.button,

  // Typography
  fontBase: fonts.web.sans,
  fontCode: "ui-monospace, monospace",

  // Text colors
  textColor: colors.text.light,
  textInverseColor: colors.surface.light,
  textMutedColor: colors["text-muted"].light,

  // Toolbar default and active colors
  barTextColor: colors["text-muted"].light,
  barSelectedColor: colors.brand.light,
  barHoverColor: colors["brand-strong"].light,
  barBg: colors.surface.light,

  // Form colors
  inputBg: colors.surface.light,
  inputBorder: colors.border.light,
  inputTextColor: colors.text.light,
  inputBorderRadius: radius.button,
})

const krewDarkTheme = create({
  base: "dark",
  colorPrimary: colors.brand.dark,
  colorSecondary: colors["brand-strong"].dark,

  // UI
  appBg: colors.bg.dark,
  appContentBg: colors.surface.dark,
  appPreviewBg: colors.bg.dark,
  appBorderColor: colors.border.dark,
  appBorderRadius: radius.button,

  // Typography
  fontBase: fonts.web.sans,
  fontCode: "ui-monospace, monospace",

  // Text colors
  textColor: colors.text.dark,
  textInverseColor: colors.text.light,
  textMutedColor: colors["text-muted"].dark,

  // Toolbar default and active colors
  barTextColor: colors["text-muted"].dark,
  barSelectedColor: colors.brand.dark,
  barHoverColor: colors["brand-strong"].dark,
  barBg: colors.surface.dark,

  // Form colors
  inputBg: colors.surface.dark,
  inputBorder: colors.border.dark,
  inputTextColor: colors.text.dark,
  inputBorderRadius: radius.button,
})

interface ExtendedDocsContext {
  store?: {
    userGlobals?: {
      get?: () => Record<string, unknown>
    }
  }
  globals?: Record<string, unknown>
}

function CustomDocsContainer({
  children,
  context,
}: React.PropsWithChildren<DocsContainerProps>) {
  const channel = context.channel ?? addons.getChannel()
  const extendedContext = context as unknown as ExtendedDocsContext
  const storeTheme = extendedContext.store?.userGlobals?.get?.()?.theme
  const initialTheme =
    (typeof storeTheme === "string" ? storeTheme : undefined) ||
    (typeof extendedContext.globals?.theme === "string"
      ? (extendedContext.globals.theme as string)
      : "")

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (initialTheme === "dark") return true
    if (initialTheme === "light") return false
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark")
    }
    return false
  })

  useEffect(() => {
    const onGlobalsChange = ({
      globals,
    }: {
      globals: Record<string, unknown>
    }) => {
      if (typeof globals?.theme === "string") {
        const dark = globals.theme === "dark"
        setIsDark(dark)
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", dark)
        }
      }
    }

    channel?.on(GLOBALS_UPDATED, onGlobalsChange)

    const observer = new MutationObserver(() => {
      const hasDark = document.documentElement.classList.contains("dark")
      setIsDark(hasDark)
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => {
      channel?.off(GLOBALS_UPDATED, onGlobalsChange)
      observer.disconnect()
    }
  }, [channel])

  const activeTheme = isDark ? krewDarkTheme : krewLightTheme

  return (
    <DocsContainer context={context} theme={activeTheme}>
      {children}
    </DocsContainer>
  )
}

const preview: Preview = {
  initialGlobals: {
    theme: import.meta.env.VITE_STORYBOOK_THEME ?? "light",
  },
  globalTypes: {
    locale: {
      name: "Locale",
      description: "Internationalization language selector",
      defaultValue: locales[0],
      toolbar: {
        icon: "globe",
        items: [
          { value: locales[0], title: "English", right: "🇺🇸" },
          { value: locales[1], title: "Hindi (हिंदी)", right: "🇮🇳" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const [globals] = useGlobals()
      const locale =
        (globals?.locale as Locale) ||
        (context.globals?.locale as Locale) ||
        locales[0]
      return (
        <LocalsProvider key={locale} locale={locale}>
          <Story />
        </LocalsProvider>
      )
    },
    withThemeByClassName({
      themes: {
        light: "",
        dark: "dark",
      },
      defaultTheme: "light",
      parentSelector: "html",
    }),
  ],
  parameters: {
    a11y: {
      test: "error",
    },
    backgrounds: {
      default: "light",
      values: [
        { name: "light", value: colors.bg.light },
        { name: "dark", value: colors.bg.dark },
      ],
    },
    docs: {
      container: CustomDocsContainer,
    },
    options: {
      storySort: {
        order: [
          "Welcome",
          "Foundations",
          ["Brand", "Colors", "Typography", "Icons", "Iconography"],
          "Components",
          "*",
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview
