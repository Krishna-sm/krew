import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  getSystemTheme,
  THEME_STORAGE_KEY,
  ThemeProvider,
  ThemeScript,
  useTheme,
} from "./theme"

describe("theme module", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe("getSystemTheme", () => {
    it("returns 'light' when window or matchMedia is undefined", () => {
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
    it("renders an inline script element with anti-flash script", () => {
      const html = renderToString(<ThemeScript />)
      expect(html).toContain("<script")
      expect(html).toContain(THEME_STORAGE_KEY)
      expect(html).toContain("prefers-color-scheme: dark")
      expect(html).toContain('classList.add("dark")')
    })

    it("uses custom storage key when provided", () => {
      const html = renderToString(<ThemeScript storageKey="custom-theme-key" />)
      expect(html).toContain("custom-theme-key")
    })
  })

  describe("useTheme in components", () => {
    function ThemeConsumer() {
      const { theme, resolvedTheme, isDark } = useTheme()
      return (
        <div data-testid="theme-consumer">
          <span data-testid="theme">{theme}</span>
          <span data-testid="resolved">{resolvedTheme}</span>
          <span data-testid="is-dark">{String(isDark)}</span>
        </div>
      )
    }

    it("returns light fallback values when rendered outside ThemeProvider", () => {
      const html = renderToString(<ThemeConsumer />)
      expect(html).toContain('<span data-testid="theme">light</span>')
      expect(html).toContain('<span data-testid="resolved">light</span>')
      expect(html).toContain('<span data-testid="is-dark">false</span>')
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
  })
})
