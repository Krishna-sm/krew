// @vitest-environment happy-dom
import type { PublicManagerSummary } from "@krew/contracts-access-control"
import { LocalsProvider } from "@krew/locals/client"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ThemeProvider } from "../lib/theme"
import { AppShell } from "./app-shell"

const pushMock = vi.fn()
const mockUsePermissions = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
  usePathname: () => "/roles",
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock("@/lib/access-control", () => ({
  usePermissions: () => mockUsePermissions(),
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

const defaultManager: PublicManagerSummary = {
  id: "00000000-0000-4000-8000-000000000010",
  name: "Priya Nair",
  designation: "Engineering Manager",
  department: "Engineering",
  email: "priya@krew.work",
  phoneNumber: "+919876543210",
}

beforeEach(() => {
  pushMock.mockReset()
  mockUsePermissions.mockReturnValue({
    user: {
      id: "user-1",
      name: "Alex Morgan",
      email: "alex.morgan@krew.work",
      phoneNumber: "+919876543200",
      designationId: null,
      role: "employee",
      manager: defaultManager,
    },
    rules: {},
    hasPermission: () => false,
    isLoading: false,
    isFetching: false,
    isRefetching: false,
    refetch: vi.fn(),
    error: null,
  })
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

  it("displays reporting manager details in the profile menu and modal", async () => {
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

    const menuManager = document.querySelector(
      '[data-testid="profile-menu-reporting-manager"]'
    )
    expect(menuManager?.textContent).toContain("Reporting Manager")
    expect(menuManager?.textContent).toContain("Priya Nair")
    expect(menuManager?.textContent).toContain("Engineering Manager")
    expect(menuManager?.textContent).toContain("Engineering")
    expect(menuManager?.textContent).toContain("priya@krew.work")
    expect(menuManager?.textContent).toContain("+919876543210")

    const viewProfileBtn = document.querySelector(
      '[role="menuitem"]'
    ) as HTMLElement
    expect(viewProfileBtn).not.toBeNull()

    await act(async () => {
      viewProfileBtn.click()
    })

    expect(
      document.querySelector('[data-testid="profile-dialog-manager-name"]')
        ?.textContent
    ).toBe("Priya Nair")
    expect(
      document.querySelector(
        '[data-testid="profile-dialog-manager-designation"]'
      )?.textContent
    ).toBe("Engineering Manager")
    expect(
      document.querySelector(
        '[data-testid="profile-dialog-manager-department"]'
      )?.textContent
    ).toBe("Engineering")
    expect(
      document.querySelector('[data-testid="profile-dialog-manager-email"]')
        ?.textContent
    ).toBe("priya@krew.work")
    expect(
      document.querySelector('[data-testid="profile-dialog-manager-phone"]')
        ?.textContent
    ).toBe("+919876543210")
  })

  it("handles manager === null gracefully for root accounts", async () => {
    mockUsePermissions.mockReturnValue({
      user: {
        id: "user-root",
        name: "Super Admin",
        email: "root@krew.work",
        phoneNumber: "+919988776655",
        designationId: null,
        role: "super_admin",
        manager: null,
      },
      rules: {},
      hasPermission: () => true,
      isLoading: false,
      isFetching: false,
      isRefetching: false,
      refetch: vi.fn(),
      error: null,
    })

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

    const menuManager = document.querySelector(
      '[data-testid="profile-menu-reporting-manager"]'
    )
    expect(menuManager?.textContent).toContain(
      "Root account — no reporting manager"
    )

    const viewProfileBtn = document.querySelector(
      '[role="menuitem"]'
    ) as HTMLElement
    await act(async () => {
      viewProfileBtn.click()
    })

    expect(
      document.querySelector(
        '[data-testid="profile-dialog-reporting-manager-empty"]'
      )?.textContent
    ).toBe("Root account — no reporting manager")
  })
})
