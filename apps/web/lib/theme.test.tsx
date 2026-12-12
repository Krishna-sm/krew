import {
  createCustomThemeFromRgb,
  CUSTOM_THEME_ID,
  DEFAULT_THEME_ID,
} from "@krew/ui-shared/themes"
// @vitest-environment happy-dom
import { Button } from "@krew/ui/components/button"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  CUSTOM_THEME_RGB_STORAGE_KEY,
  getSystemTheme,
  parseThemeName,
  THEME_NAME_STORAGE_KEY,
  THEME_STORAGE_KEY,
  ThemeProvider,
  ThemeScript,
  useTheme,
} from "./theme"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

function ThemeConsumer() {
  const {
    theme,
    resolvedTheme,
    isDark,
    themeName,
    activeTheme,
    availableThemes,
    setThemeName,
    setCustomTheme,
  } = useTheme()
  return (
    <div data-testid="theme-consumer">
      <span data-testid="theme">{theme}</span>
      <span data-testid="resolved">{resolvedTheme}</span>
      <span data-testid="is-dark">{String(isDark)}</span>
      <span data-testid="theme-name">{themeName}</span>
      <span data-testid="active-theme-id">{activeTheme.id}</span>
      <span data-testid="available-count">{availableThemes.length}</span>
      <Button
        variant="ghost"
        data-testid="set-invalid-theme"
        onClick={() => setThemeName("unknown-theme")}
      >
        Set invalid
      </Button>
      <Button
        variant="ghost"
        data-testid="set-indigo-theme"
        onClick={() => setThemeName("indigo")}
      >
        Set indigo
      </Button>
      <Button
        variant="ghost"
        data-testid="set-custom-theme"
        onClick={() => setCustomTheme({ r: 234, g: 88, b: 12 })}
      >
        Set custom
      </Button>
    </div>
  )
}

describe("theme module", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
    document.documentElement.removeAttribute("data-theme")
    document.documentElement.classList.remove("dark")
  })

  describe("getSystemTheme", () => {
    it("returns 'light' when window or matchMedia is undefined", () => {
      vi.stubGlobal("window", undefined)
      expect(getSystemTheme()).toBe("light")
    })

    it("returns 'light' when matchMedia does not match dark", () => {
      vi.stubGlobal("window", {
        matchMedia: vi.fn().mockReturnValue({ matches: false }),
      })
      expect(getSystemTheme()).toBe("light")
    })

    it("returns 'dark' when matchMedia matches dark", () => {
      vi.stubGlobal("window", {
        matchMedia: vi.fn().mockReturnValue({ matches: true }),
      })
      expect(getSystemTheme()).toBe("dark")
    })
  })

  describe("ThemeScript", () => {
    it("renders an inline anti-flash script setting .dark and data-theme", () => {
      const html = renderToString(<ThemeScript />)
      expect(html).toContain("<script")
      expect(html).toContain(THEME_STORAGE_KEY)
      expect(html).toContain(THEME_NAME_STORAGE_KEY)
      expect(html).toContain(DEFAULT_THEME_ID)
      expect(html).toContain("indigo")
      expect(html).toContain("prefers-color-scheme: dark")
      expect(html).toContain('classList.add("dark")')
      expect(html).toContain('setAttribute("data-theme"')
    })

    it("uses custom storage keys when provided", () => {
      const html = renderToString(
        <ThemeScript
          storageKey="custom-theme-key"
          themeNameStorageKey="custom-theme-name-key"
        />
      )
      expect(html).toContain("custom-theme-key")
      expect(html).toContain("custom-theme-name-key")
    })
  })

  describe("parseThemeName", () => {
    it("falls back to default theme when stored theme id is invalid", () => {
      expect(parseThemeName("non-existent")).toBe(DEFAULT_THEME_ID)
      expect(parseThemeName(null)).toBe(DEFAULT_THEME_ID)
      expect(parseThemeName("indigo")).toBe("indigo")
      expect(parseThemeName(DEFAULT_THEME_ID)).toBe(DEFAULT_THEME_ID)
    })
  })

  describe("useTheme in components", () => {
    it("returns default fallback values when rendered outside ThemeProvider", () => {
      const html = renderToString(<ThemeConsumer />)
      expect(html).toContain('<span data-testid="theme">light</span>')
      expect(html).toContain('<span data-testid="resolved">light</span>')
      expect(html).toContain('<span data-testid="is-dark">false</span>')
      expect(html).toContain(
        `<span data-testid="theme-name">${DEFAULT_THEME_ID}</span>`
      )
    })

    it("renders with light theme when ThemeProvider defaultTheme='light'", () => {
      const html = renderToString(
        <ThemeProvider defaultTheme="light">
          <ThemeConsumer />
        </ThemeProvider>
      )
      expect(html).toContain('<span data-testid="theme">light</span>')
      expect(html).toContain('<span data-testid="resolved">light</span>')
      expect(html).toContain('<span data-testid="is-dark">false</span>')
      expect(html).toContain(
        `<span data-testid="active-theme-id">${DEFAULT_THEME_ID}</span>`
      )
    })

    it("renders with dark theme when ThemeProvider defaultTheme='dark'", () => {
      const html = renderToString(
        <ThemeProvider defaultTheme="dark">
          <ThemeConsumer />
        </ThemeProvider>
      )
      expect(html).toContain('<span data-testid="theme">dark</span>')
      expect(html).toContain('<span data-testid="resolved">dark</span>')
      expect(html).toContain('<span data-testid="is-dark">true</span>')
    })

    it("sets data-theme on html and falls back to krew-green on invalid stored id", async () => {
      localStorage.setItem(THEME_NAME_STORAGE_KEY, "invalid-stored-theme")

      const container = document.createElement("div")
      document.body.appendChild(container)
      const root: Root = createRoot(container)

      try {
        await act(async () => {
          root.render(
            <ThemeProvider defaultTheme="light">
              <ThemeConsumer />
            </ThemeProvider>
          )
        })

        expect(document.documentElement.getAttribute("data-theme")).toBe(
          DEFAULT_THEME_ID
        )
        expect(
          container.querySelector('[data-testid="theme-name"]')?.textContent
        ).toBe(DEFAULT_THEME_ID)

        const btn = container.querySelector(
          '[data-testid="set-invalid-theme"]'
        ) as HTMLButtonElement
        await act(async () => {
          btn.click()
        })

        expect(localStorage.getItem(THEME_NAME_STORAGE_KEY)).toBe(
          DEFAULT_THEME_ID
        )
        expect(document.documentElement.getAttribute("data-theme")).toBe(
          DEFAULT_THEME_ID
        )

        const indigoBtn = container.querySelector(
          '[data-testid="set-indigo-theme"]'
        ) as HTMLButtonElement
        await act(async () => {
          indigoBtn.click()
        })

        expect(localStorage.getItem(THEME_NAME_STORAGE_KEY)).toBe("indigo")
        expect(document.documentElement.getAttribute("data-theme")).toBe(
          "indigo"
        )

        const customBtn = container.querySelector(
          '[data-testid="set-custom-theme"]'
        ) as HTMLButtonElement
        await act(async () => {
          customBtn.click()
        })

        const expectedCustom = createCustomThemeFromRgb({
          r: 234,
          g: 88,
          b: 12,
        })
        expect(localStorage.getItem(THEME_NAME_STORAGE_KEY)).toBe(
          CUSTOM_THEME_ID
        )
        expect(localStorage.getItem(CUSTOM_THEME_RGB_STORAGE_KEY)).toBe(
          JSON.stringify({ r: 234, g: 88, b: 12 })
        )
        expect(document.documentElement.getAttribute("data-theme")).toBe(
          CUSTOM_THEME_ID
        )
        expect(document.documentElement.style.getPropertyValue("--brand")).toBe(
          expectedCustom.colors.brand.light
        )

        await act(async () => {
          indigoBtn.click()
        })
        expect(document.documentElement.style.getPropertyValue("--brand")).toBe(
          ""
        )
      } finally {
        act(() => root.unmount())
        document.body.innerHTML = ""
      }
    })
  })
})
