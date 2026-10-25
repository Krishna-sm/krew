import "@krew/ui/globals.css"
import {
  DocsContainer,
  type DocsContainerProps,
} from "@storybook/addon-docs/blocks"
import { withThemeByClassName } from "@storybook/addon-themes"
import type { Preview } from "@storybook/react-vite"
import { useEffect, useState } from "react"
import { GLOBALS_UPDATED } from "storybook/internal/core-events"
import { addons } from "storybook/preview-api"
import { create } from "storybook/theming"
import "./preview.css"

const krewLightTheme = create({
  base: "light",
  colorPrimary: "#1e9e6a",
  colorSecondary: "#0f5c43",

  // UI
  appBg: "#f6f8f7",
  appContentBg: "#ffffff",
  appPreviewBg: "#f6f8f7",
  appBorderColor: "#e5e7eb",
  appBorderRadius: 12,

  // Typography
  fontBase: "'Outfit', sans-serif",
  fontCode: "ui-monospace, monospace",

  // Text colors
  textColor: "#111827",
  textInverseColor: "#ffffff",
  textMutedColor: "#4b5563",

  // Toolbar default and active colors
  barTextColor: "#4b5563",
  barSelectedColor: "#1e9e6a",
  barHoverColor: "#0f5c43",
  barBg: "#ffffff",

  // Form colors
  inputBg: "#ffffff",
  inputBorder: "#e5e7eb",
  inputTextColor: "#111827",
  inputBorderRadius: 12,
})

const krewDarkTheme = create({
  base: "dark",
  colorPrimary: "#34c88a",
  colorSecondary: "#2bb27b",

  // UI
  appBg: "#0e1211",
  appContentBg: "#171c1a",
  appPreviewBg: "#0e1211",
  appBorderColor: "#262c2a",
  appBorderRadius: 12,

  // Typography
  fontBase: "'Outfit', sans-serif",
  fontCode: "ui-monospace, monospace",

  // Text colors
  textColor: "#f3f4f6",
  textInverseColor: "#111827",
  textMutedColor: "#9ca3af",

  // Toolbar default and active colors
  barTextColor: "#9ca3af",
  barSelectedColor: "#34c88a",
  barHoverColor: "#2bb27b",
  barBg: "#171c1a",

  // Form colors
  inputBg: "#171c1a",
  inputBorder: "#262c2a",
  inputTextColor: "#f3f4f6",
  inputBorderRadius: 12,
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
  decorators: [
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
    backgrounds: {
      default: "light",
      values: [
        { name: "light", value: "#f6f8f7" },
        { name: "dark", value: "#0e1211" },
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
