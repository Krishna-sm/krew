import {
  createCustomThemeFromRgb,
  DEFAULT_THEME_ID,
  THEME_REGISTRY,
  type ThemeMode,
} from "@krew/ui-shared/themes"
import { expect, type Page, test } from "@playwright/test"

const CSS_TOKEN_VARS = ["brand", "bg", "surface", "text"] as const
const STORAGE_KEYS = {
  mode: "krew-theme",
  themeId: "krew-theme-name",
  customRgb: "krew-custom-theme-rgb",
  customCss: "krew-custom-theme-css",
} as const

async function setupAuthenticatedSession(page: Page, baseURL: string) {
  await page.context().addCookies([
    {
      name: "better-auth.session_token",
      value: "e2e-session-token",
      url: baseURL,
      httpOnly: true,
      sameSite: "Lax",
    },
  ])

  await page.route("**/api/auth/get-session*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        session: {
          id: "e2e-session-id",
          userId: "e2e-user-id",
          expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        },
        user: {
          id: "e2e-user-id",
          name: "Alex Morgan",
          email: "alex@krew.app",
        },
      }),
    })
  })
}

async function readRootTokenVars(page: Page) {
  return page.evaluate(
    (vars) => {
      const style = getComputedStyle(document.documentElement)
      return Object.fromEntries(
        vars.map((name) => [
          name,
          style.getPropertyValue(`--${name}`).trim().toLowerCase(),
        ])
      )
    },
    [...CSS_TOKEN_VARS]
  )
}

function normalizeHex(value: string): string {
  const hex = value.trim().toLowerCase()
  if (/^#[0-9a-f]{3}$/.test(hex)) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
  }
  return hex
}

async function assertThemeApplied(
  page: Page,
  themeId: string,
  mode: ThemeMode
) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", themeId)

  if (mode === "dark") {
    await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  } else {
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/)
  }

  const expected = THEME_REGISTRY.resolveColors(themeId, mode)
  const actual = await readRootTokenVars(page)
  for (const name of CSS_TOKEN_VARS) {
    expect(normalizeHex(actual[name] ?? "")).toBe(normalizeHex(expected[name]))
  }
}

async function switchPresetTheme(page: Page, themeId: string) {
  await page.getByTestId(`theme-option-${themeId}`).click()
  await expect(page.getByTestId("theme-switch-alert")).toBeVisible()
  await page.getByTestId("theme-switch-confirm").click()
  await expect(page.getByTestId("theme-switch-alert")).toBeHidden()
}

test.describe("Web multi-theme settings & runtime persistence", () => {
  const runtimeErrors: string[] = []

  test.beforeEach(async ({ page, baseURL }) => {
    runtimeErrors.length = 0
    page.on("pageerror", (error) => {
      runtimeErrors.push(error.message)
    })
    page.on("console", (msg) => {
      if (msg.type() === "error" && msg.text().includes("Hydration failed")) {
        runtimeErrors.push(msg.text())
      }
    })
    await setupAuthenticatedSession(page, baseURL ?? "http://localhost:3000")
  })

  test.afterEach(() => {
    expect(runtimeErrors).toEqual([])
  })

  test("navigates via topbar avatar menu, tests preview sheet Cancel vs Switch, cycles all presets, and persists across reload without FOUC", async ({
    page,
  }) => {
    await page.goto("/")
    await page.getByLabel("AM Alex Morgan profile menu").click()
    await page.getByTestId("profile-menu-appearance").click()
    await expect(page).toHaveURL(/\/settings\/theme$/)

    await assertThemeApplied(page, DEFAULT_THEME_ID, "light")

    // Mode switching: light -> dark -> system (dark & light media queries)
    await page.getByTestId("theme-mode-dark").click()
    await assertThemeApplied(page, DEFAULT_THEME_ID, "dark")
    await expect
      .poll(() =>
        page.evaluate((key) => localStorage.getItem(key), STORAGE_KEYS.mode)
      )
      .toBe("dark")

    await page.emulateMedia({ colorScheme: "dark" })
    await page.getByTestId("theme-mode-system").click()
    await assertThemeApplied(page, DEFAULT_THEME_ID, "dark")

    await page.emulateMedia({ colorScheme: "light" })
    await assertThemeApplied(page, DEFAULT_THEME_ID, "light")

    await page.getByTestId("theme-mode-light").click()
    await assertThemeApplied(page, DEFAULT_THEME_ID, "light")

    // Open Indigo preview modal, exercise internal preview controls, then Cancel
    await page.getByTestId("theme-option-indigo").click()
    await expect(page.getByTestId("theme-switch-alert")).toBeVisible()
    await expect(page.getByTestId("theme-preview-stage")).toBeVisible()

    await page.getByTestId("theme-preview-mode-dark").click()
    await page.getByTestId("theme-preview-tab-leaves").click()
    await page.getByTestId("theme-preview-tab-settings").click()
    await page.getByTestId("theme-preview-tab-home").click()
    await page.getByTestId("theme-preview-mode-light").click()

    await page.getByTestId("theme-switch-cancel").click()
    await expect(page.getByTestId("theme-switch-alert")).toBeHidden()
    await assertThemeApplied(page, DEFAULT_THEME_ID, "light")

    // Cycle all built-in themes in registry (start on non-default presets then return to default)
    const builtInThemes = THEME_REGISTRY.list()
    const cycleOrder = [
      ...builtInThemes.filter((theme) => theme.id !== DEFAULT_THEME_ID),
      THEME_REGISTRY.get(DEFAULT_THEME_ID),
    ]

    for (const theme of cycleOrder) {
      await switchPresetTheme(page, theme.id)
      await assertThemeApplied(page, theme.id, "light")
      await expect
        .poll(() =>
          page.evaluate(
            (key) => localStorage.getItem(key),
            STORAGE_KEYS.themeId
          )
        )
        .toBe(theme.id)
    }

    // Switch to Goibibo Dark, reload, and verify zero-FOUC early DOM attributes + persisted vars
    await switchPresetTheme(page, "goibibo")
    await page.getByTestId("theme-mode-dark").click()
    await assertThemeApplied(page, "goibibo", "dark")

    await page.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => {
        const root = document.documentElement
        root.dataset.e2eDomLoadedTheme = root.dataset.theme ?? ""
        root.dataset.e2eDomLoadedDark = String(root.classList.contains("dark"))
      })
    })

    await page.reload()
    const domLoadedSnapshot = await page.evaluate(() => ({
      theme: document.documentElement.dataset.e2eDomLoadedTheme,
      isDark: document.documentElement.dataset.e2eDomLoadedDark === "true",
    }))
    expect(domLoadedSnapshot).toEqual({ theme: "goibibo", isDark: true })
    await assertThemeApplied(page, "goibibo", "dark")
  })

  test("creates and persists a custom RGB theme and cleans inline overrides when switching back to a preset", async ({
    page,
  }) => {
    await page.goto("/settings/theme")

    await page.getByTestId("theme-option-custom").click()
    await expect(page.getByTestId("theme-custom-builder")).toBeVisible()

    await page.getByTestId("theme-custom-tone-warm").click()
    await page.getByTestId("theme-custom-generate").click()
    await page.getByTestId("theme-custom-input-r").fill("210")
    await page.getByTestId("theme-custom-input-g").fill("90")
    await page.getByTestId("theme-custom-input-b").fill("45")

    await expect(page.getByTestId("theme-switch-alert")).toBeVisible()
    await page.getByTestId("theme-switch-confirm").click()
    await expect(page.getByTestId("theme-switch-alert")).toBeHidden()

    const expectedCustom = createCustomThemeFromRgb({ r: 210, g: 90, b: 45 })
    await expect(page.locator("html")).toHaveAttribute("data-theme", "custom")

    const customVarsBeforeReload = await readRootTokenVars(page)
    expect(normalizeHex(customVarsBeforeReload.brand ?? "")).toBe(
      normalizeHex(expectedCustom.colors.brand.light)
    )

    const storedRgb = await page.evaluate(
      (key) => localStorage.getItem(key),
      STORAGE_KEYS.customRgb
    )
    const storedCss = await page.evaluate(
      (key) => localStorage.getItem(key),
      STORAGE_KEYS.customCss
    )
    expect(storedRgb).toBe('{"r":210,"g":90,"b":45}')
    const parsedCss = JSON.parse(storedCss ?? "{}") as {
      light?: Record<string, string>
      dark?: Record<string, string>
    }
    expect(parsedCss.light?.["--brand"]?.toLowerCase()).toBe(
      expectedCustom.colors.brand.light.toLowerCase()
    )
    expect(parsedCss.dark?.["--brand"]?.toLowerCase()).toBe(
      expectedCustom.colors.brand.dark.toLowerCase()
    )

    await page.reload()
    await expect(page.locator("html")).toHaveAttribute("data-theme", "custom")
    const customVarsAfterReload = await readRootTokenVars(page)
    expect(normalizeHex(customVarsAfterReload.brand ?? "")).toBe(
      normalizeHex(expectedCustom.colors.brand.light)
    )

    // Switching back to a preset restores preset CSS vars and clears custom inline style overrides
    await switchPresetTheme(page, "indigo")
    await assertThemeApplied(page, "indigo", "light")
    const inlineBrand = await page.evaluate(() =>
      document.documentElement.style.getPropertyValue("--brand")
    )
    expect(inlineBrand).toBe("")
  })
})
