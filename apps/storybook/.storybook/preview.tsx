import { locales, type Locale } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import {
  DEFAULT_THEME_ID,
  getTheme,
  listThemes,
  THEME_REGISTRY,
} from "@krew/ui-shared/themes"
import { fonts, radius } from "@krew/ui-shared/tokens"
import {
  DocsContainer,
  type DocsContainerProps,
} from "@storybook/addon-docs/blocks"
import { withThemeByClassName } from "@storybook/addon-themes"
import type { Preview } from "@storybook/react-vite"
import { useEffect, useMemo, useState } from "react"
import { GLOBALS_UPDATED } from "storybook/internal/core-events"
import { addons, useGlobals } from "storybook/preview-api"
import { create } from "storybook/theming"

import "./globals.css"
import "./preview.css"

function resolveThemeName(value: unknown): string {
  if (typeof value === "string" && THEME_REGISTRY.has(value)) {
    return value
  }
  return DEFAULT_THEME_ID
}

function buildStorybookDocsTheme(themeId: string, isDark: boolean) {
  const mode = isDark ? "dark" : "light"
  const active = getTheme(themeId)
  const c = active.colors

  return create({
    base: mode,
    colorPrimary: c.brand[mode],
    colorSecondary: c["brand-strong"][mode],

    // UI
    appBg: c.bg[mode],
    appContentBg: c.surface[mode],
    appPreviewBg: c.bg[mode],
    appBorderColor: c.border[mode],
    appBorderRadius: radius.button,

    // Typography
    fontBase: fonts.web.sans,
    fontCode: "ui-monospace, monospace",

    // Text colors
    textColor: c.text[mode],
    textInverseColor: isDark ? c.text.light : c.surface.light,
    textMutedColor: c["text-muted"][mode],

    // Toolbar default and active colors
    barTextColor: c["text-muted"][mode],
    barSelectedColor: c.brand[mode],
    barHoverColor: c["brand-strong"][mode],
    barBg: c.surface[mode],

    // Form colors
    inputBg: c.surface[mode],
    inputBorder: c.border[mode],
    inputTextColor: c.text[mode],
    inputBorderRadius: radius.button,
  })
}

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
  const storeGlobals = extendedContext.store?.userGlobals?.get?.()
  const initialTheme =
    (typeof storeGlobals?.theme === "string"
      ? storeGlobals.theme
      : undefined) ||
    (typeof extendedContext.globals?.theme === "string"
      ? (extendedContext.globals.theme as string)
      : "")
  const initialThemeName = resolveThemeName(
    storeGlobals?.themeName ?? extendedContext.globals?.themeName
  )

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (initialTheme === "dark") return true
    if (initialTheme === "light") return false
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark")
    }
    return false
  })
  const [themeName, setThemeName] = useState<string>(() => {
    if (typeof document !== "undefined") {
      const attr = document.documentElement.getAttribute("data-theme")
      if (attr) return resolveThemeName(attr)
    }
    return initialThemeName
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
      if (typeof globals?.themeName === "string") {
        const nextName = resolveThemeName(globals.themeName)
        setThemeName(nextName)
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-theme", nextName)
        }
      }
    }

    channel?.on(GLOBALS_UPDATED, onGlobalsChange)

    const observer = new MutationObserver(() => {
      const hasDark = document.documentElement.classList.contains("dark")
      const nextAttr = document.documentElement.getAttribute("data-theme")
      setIsDark(hasDark)
      if (nextAttr) {
        setThemeName(resolveThemeName(nextAttr))
      }
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    })

    return () => {
      channel?.off(GLOBALS_UPDATED, onGlobalsChange)
      observer.disconnect()
    }
  }, [channel])

  const activeTheme = useMemo(
    () => buildStorybookDocsTheme(themeName, isDark),
    [themeName, isDark]
  )

  return (
    <DocsContainer context={context} theme={activeTheme}>
      {children}
    </DocsContainer>
  )
}

const defaultThemeColors = getTheme(DEFAULT_THEME_ID).colors

const preview: Preview = {
  initialGlobals: {
    theme: import.meta.env.VITE_STORYBOOK_THEME ?? "light",
    themeName: DEFAULT_THEME_ID,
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
    themeName: {
      name: "Theme",
      description: "Active brand color theme",
      defaultValue: DEFAULT_THEME_ID,
      toolbar: {
        icon: "paintbrush",
        items: listThemes().map((theme) => ({
          value: theme.id,
          title: theme.label,
        })),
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
      const activeThemeName = resolveThemeName(
        globals?.themeName ?? context.globals?.themeName
      )

      useEffect(() => {
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-theme", activeThemeName)
        }
      }, [activeThemeName])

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
        { name: "light", value: defaultThemeColors.bg.light },
        { name: "dark", value: defaultThemeColors.bg.dark },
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
