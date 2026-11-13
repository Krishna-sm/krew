import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ProfileHero } from "./profile-hero"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  accessibilityLabel?: string
}

type TestElement = React.ReactElement<TestProps>

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => {
      if (key === "common.profile.title") return "Profile"
      if (key === "common.profile.teamMember") return "Team Member"
      if (key === "common.profile.viewProfile") return "View profile"
      return key
    },
  }),
}))

describe("ProfileHero", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders with user name, subtitle, and triggers onPress when clicked", () => {
    const onPress = vi.fn()
    const element = ProfileHero({
      name: "Ryan Schnetzer",
      subtitle: "ryansc@acme.co",
      onPress,
    }) as TestElement

    expect(element.props.testID).toBe("profile-hero")
    expect(element.props.accessibilityLabel).toBe("Profile, Ryan Schnetzer")

    element.props.onPress?.()
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("renders non-pressable container if onPress is omitted", () => {
    const element = ProfileHero({
      name: "Jane Doe",
      subtitle: "Engineering",
      testID: "static-profile-hero",
    }) as TestElement

    expect(element.props.testID).toBe("static-profile-hero")
    expect(element.props.onPress).toBeUndefined()
  })
})
