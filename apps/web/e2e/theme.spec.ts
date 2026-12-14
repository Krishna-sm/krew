import type {
  CreateCustomThemeOutput,
  CustomThemeRecord,
  MeThemeResponse,
  UpdateThemePreferenceOutput,
} from "@krew/contracts-theme"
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
  let seq = 1
  const dbState: MeThemeResponse = {
    preference: {
      mode: "system",
      themeId: DEFAULT_THEME_ID,
      activeCustomThemeId: null,
    },
    customThemes: [],
  }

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

  await page.route("**/api/me/theme*", async (route) => {
    const req = route.request()
    if (req.method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(dbState),
      })
      return
    }
    if (req.method() === "PUT") {
      const body = req.postDataJSON() as UpdateThemePreferenceOutput
      dbState.preference = {
        mode: body.mode,
        themeId: body.themeId,
        activeCustomThemeId: body.activeCustomThemeId ?? null,
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(dbState.preference),
      })
      return
    }
    await route.continue()
  })

  const handleCustomThemesRoute = async (
    route: Parameters<Parameters<Page["route"]>[1]>[0]
  ) => {
    const req = route.request()
    if (req.method() === "POST") {
      const body = req.postDataJSON() as CreateCustomThemeOutput
      const now = new Date().toISOString()
      const created: CustomThemeRecord = {
        id: `00000000-0000-4000-8000-${String(seq++).padStart(12, "0")}`,
        name: body.name,
        r: body.r,
        g: body.g,
        b: body.b,
        tone: body.tone,
        createdAt: now,
        updatedAt: now,
      }
      dbState.customThemes.push(created)
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(created),
      })
      return
    }
    if (req.method() === "DELETE") {
      const targetId = req.url().split("/").pop() ?? ""
      const index = dbState.customThemes.findIndex(
        (item) => item.id === targetId
      )
      if (index !== -1) {
        dbState.customThemes.splice(index, 1)
      }
      if (dbState.preference.activeCustomThemeId === targetId) {
        dbState.preference = {
          ...dbState.preference,
          themeId: DEFAULT_THEME_ID,
          activeCustomThemeId: null,
        }
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ id: targetId }),
      })
      return
    }
    await route.continue()
  }

  await page.route("**/api/me/custom-themes", handleCustomThemesRoute)
  await page.route("**/api/me/custom-themes/**", handleCustomThemesRoute)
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

test.describe("Web multi-theme settings & DB persistence", () => {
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
    await page.getByTestId("theme-mode-light").click()
    await assertThemeApplied(page, DEFAULT_THEME_ID, "light")

    // Cancel preserves previous theme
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

    // Cycle all built-in presets
    const builtInThemes = THEME_REGISTRY.list()
    const cycleOrder = [
      ...builtInThemes.filter((theme) => theme.id !== DEFAULT_THEME_ID),
      THEME_REGISTRY.get(DEFAULT_THEME_ID),
    ]

    for (const theme of cycleOrder) {
      await switchPresetTheme(page, theme.id)
      await assertThemeApplied(page, theme.id, "light")
    }

    // Switch to Goibibo Dark, reload, verify zero-FOUC early DOM attributes + persisted vars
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

  test("creates multiple named custom themes, switches between them across reload, and falls back when deleting active custom theme", async ({
    page,
  }) => {
    await page.goto("/settings/theme")

    // Create first saved custom theme: "Sunset Coral"
    await page.getByTestId("theme-option-custom").click()
    await expect(page.getByTestId("theme-custom-builder")).toBeVisible()
    await page.getByTestId("theme-custom-input-name").fill("Sunset Coral")
    await page.getByTestId("theme-custom-tone-warm").click()
    await page.getByTestId("theme-custom-input-r").fill("210")
    await page.getByTestId("theme-custom-input-g").fill("90")
    await page.getByTestId("theme-custom-input-b").fill("45")
    await page.getByTestId("theme-switch-confirm").click()
    await expect(page.getByTestId("theme-switch-alert")).toBeHidden()

    const coralTheme = createCustomThemeFromRgb({ r: 210, g: 90, b: 45 })
    await expect(page.getByTestId("theme-saved-custom-section")).toBeVisible()
    await expect(page.locator("html")).toHaveAttribute("data-theme", "custom")
    expect(normalizeHex((await readRootTokenVars(page)).brand ?? "")).toBe(
      normalizeHex(coralTheme.colors.brand.light)
    )

    // Create second saved custom theme: "Mint Fresh"
    await page.getByTestId("theme-option-custom").click()
    await page.getByTestId("theme-custom-input-name").fill("Mint Fresh")
    await page.getByTestId("theme-custom-input-r").fill("16")
    await page.getByTestId("theme-custom-input-g").fill("185")
    await page.getByTestId("theme-custom-input-b").fill("129")
    await page.getByTestId("theme-switch-confirm").click()
    await expect(page.getByTestId("theme-switch-alert")).toBeHidden()

    const mintTheme = createCustomThemeFromRgb({ r: 16, g: 185, b: 129 })
    expect(normalizeHex((await readRootTokenVars(page)).brand ?? "")).toBe(
      normalizeHex(mintTheme.colors.brand.light)
    )

    // Switch back to first saved custom theme ("Sunset Coral") via its saved card
    const coralId = "00000000-0000-4000-8000-000000000001"
    await page.getByTestId(`theme-option-custom-${coralId}`).click()
    await page.getByTestId("theme-switch-confirm").click()
    await expect(page.getByTestId("theme-switch-alert")).toBeHidden()

    expect(normalizeHex((await readRootTokenVars(page)).brand ?? "")).toBe(
      normalizeHex(coralTheme.colors.brand.light)
    )

    // Reload -> restored cleanly from server & FOUC mirror
    await page.reload()
    await expect(page.locator("html")).toHaveAttribute("data-theme", "custom")
    expect(normalizeHex((await readRootTokenVars(page)).brand ?? "")).toBe(
      normalizeHex(coralTheme.colors.brand.light)
    )

    // Delete active custom theme ("Sunset Coral") -> falls back to default preset & clears inline custom override
    await page.getByTestId(`theme-custom-delete-${coralId}`).click()
    await assertThemeApplied(page, DEFAULT_THEME_ID, "light")
    const inlineBrand = await page.evaluate(() =>
      document.documentElement.style.getPropertyValue("--brand")
    )
    expect(inlineBrand).toBe("")
  })
})
