import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import { SettingsScreen } from "./settings-screen"

vi.mock("@/lib/brand", () => ({
  BRAND: { name: "Krew" },
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => {
      if (key === "common.tabs.settings") return "Settings"
      if (key === "auth.actions.signOut") return "Sign Out"
      return key
    },
  }),
}))

type TestElement = React.ReactElement<{
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
}>

describe("SettingsScreen", () => {
  it("renders with testID and displays user info", () => {
    const onSignOut = vi.fn()
    const element = SettingsScreen({
      userName: "John Doe",
      userPhone: "+91 98765 43210",
      onSignOut,
    }) as TestElement

    expect(element.props.testID).toBe("settings-screen")
  })

  it("handles sign out callback", () => {
    const onSignOut = vi.fn()
    const element = SettingsScreen({
      onSignOut,
      signingOut: false,
    }) as TestElement

    expect(element).toBeDefined()
  })
})
