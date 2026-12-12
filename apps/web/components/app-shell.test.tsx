// @vitest-environment happy-dom
import { LocalsProvider } from "@krew/locals/client"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ThemeProvider } from "../lib/theme"
import { AppShell } from "./app-shell"

const pushMock = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
  usePathname: () => "/roles",
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock("@/lib/use-auth", () => ({
  authClient: {
    signOut: vi.fn(),
  },
  authSession: () => ({
    user: {
      id: "user-1",
      name: "Alex Morgan",
      email: "alex.morgan@krew.work",
    },
    session: {},
  }),
}))

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  pushMock.mockReset()
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  document.body.innerHTML = ""
})

describe("AppShell profile menu and theme toggle", () => {
  it("renders profile menu with dark mode switch in light mode by default", async () => {
    await act(async () => {
      root.render(
        <LocalsProvider>
          <ThemeProvider defaultTheme="light">
            <AppShell defaultProfileMenuOpen>
              <div>Page Content</div>
            </AppShell>
          </ThemeProvider>
        </LocalsProvider>
      )
    })

    expect(document.body.innerHTML).toContain("Page Content")
    expect(document.body.innerHTML).toContain("Alex Morgan")
    expect(document.body.innerHTML).toContain("Dark Mode")
    const switchEl = document.querySelector('[role="switch"]')
    expect(switchEl).not.toBeNull()
    expect(switchEl?.getAttribute("aria-checked")).toBe("false")
  })

  it("renders dark mode switch as checked when theme is dark", async () => {
    await act(async () => {
      root.render(
        <LocalsProvider>
          <ThemeProvider defaultTheme="dark">
            <AppShell defaultProfileMenuOpen>
              <div>Page Content</div>
            </AppShell>
          </ThemeProvider>
        </LocalsProvider>
      )
    })

    expect(document.body.innerHTML).toContain("Dark Mode")
    const switchEl = document.querySelector('[role="switch"]')
    expect(switchEl).not.toBeNull()
    expect(switchEl?.getAttribute("aria-checked")).toBe("true")
  })

  it("toggles theme and updates .dark class on click", async () => {
    await act(async () => {
      root.render(
        <LocalsProvider>
          <ThemeProvider defaultTheme="light">
            <AppShell defaultProfileMenuOpen>
              <div>Page Content</div>
            </AppShell>
          </ThemeProvider>
        </LocalsProvider>
      )
    })

    const switchEl = document.querySelector('[role="switch"]') as HTMLElement
    expect(switchEl).not.toBeNull()
    expect(switchEl.getAttribute("aria-checked")).toBe("false")
    expect(document.documentElement.classList.contains("dark")).toBe(false)

    await act(async () => {
      switchEl.click()
    })

    expect(switchEl.getAttribute("aria-checked")).toBe("true")
    expect(document.documentElement.classList.contains("dark")).toBe(true)
  })

  it("navigates to /settings/theme when clicking Appearance in profile menu", async () => {
    await act(async () => {
      root.render(
        <LocalsProvider>
          <ThemeProvider defaultTheme="light">
            <AppShell defaultProfileMenuOpen>
              <div>Page Content</div>
            </AppShell>
          </ThemeProvider>
        </LocalsProvider>
      )
    })

    const appearanceBtn = document.querySelector(
      '[data-testid="profile-menu-appearance"]'
    ) as HTMLButtonElement
    expect(appearanceBtn).not.toBeNull()

    await act(async () => {
      appearanceBtn.click()
    })

    expect(pushMock).toHaveBeenCalledWith("/settings/theme")
  })
})
