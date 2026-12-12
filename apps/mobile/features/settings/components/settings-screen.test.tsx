import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { SettingsScreen } from "./settings-screen"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  disabled?: boolean
  loading?: boolean
}

type TestElement = React.ReactElement<TestProps>

function findByTestID(
  node: React.ReactNode,
  testID: string
): TestElement | undefined {
  if (!React.isValidElement<TestProps>(node)) return undefined
  if (node.props.testID === testID) return node
  for (const child of React.Children.toArray(node.props.children)) {
    const found = findByTestID(child, testID)
    if (found) return found
  }
  return undefined
}

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("@/lib/brand", () => ({
  BRAND: {
    name: "Krew",
    icon: "icon.png",
    splashIcon: "splash-icon.png",
    favicon: "favicon.png",
  },
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

describe("SettingsScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders screen composition with header, profile hero, preferences, and footer", () => {
    const onBack = vi.fn()
    const onSignOut = vi.fn()
    const onViewProfile = vi.fn()
    const onThemePress = vi.fn()

    const element = SettingsScreen({
      userName: "Ryan Schnetzer",
      userEmail: "ryansc@acme.co",
      themeLabel: "Krew Green · Dark Mode",
      appVersion: "v1.2.3",
      onBack,
      onSignOut,
      onViewProfile,
      onThemePress,
    }) as TestElement

    expect(element.props.testID).toBe("settings-screen")

    const rootChildren = React.Children.toArray(element.props.children)
    expect(rootChildren.length).toBe(2) // Header + ScrollView

    const header = rootChildren[0] as TestElement
    const scrollView = rootChildren[1] as TestElement

    const headerChildren = React.Children.toArray(header.props.children)
    const backButton = headerChildren[0] as TestElement
    expect(backButton.props.testID).toBe("settings-back-button")
    backButton.props.onPress?.()
    expect(onBack).toHaveBeenCalledTimes(1)

    const scrollChildren = React.Children.toArray(scrollView.props.children)
    expect(scrollChildren.length).toBe(2) // ProfileHero + Section container

    const themeRow = findByTestID(element, "settings-theme-row")
    expect(themeRow).toBeDefined()
    themeRow?.props.onPress?.()
    expect(onThemePress).toHaveBeenCalledTimes(1)
  })

  it("handles sign out loading state", () => {
    const onSignOut = vi.fn()
    const element = SettingsScreen({
      userName: "Test User",
      signingOut: true,
      onSignOut,
    }) as TestElement

    expect(element.props.testID).toBe("settings-screen")
  })

  it("defaults app version to the native version and build number", () => {
    const element = SettingsScreen({
      userName: "Test User",
    }) as TestElement

    expect(findByTestID(element, "settings-app-version")?.props.children).toBe(
      "v1.0.0 (1)"
    )
  })

  it("hides app version line when version is not available", () => {
    const element = SettingsScreen({
      userName: "Test User",
      appVersion: null,
    }) as TestElement

    expect(findByTestID(element, "settings-app-version")).toBeUndefined()
  })
})
