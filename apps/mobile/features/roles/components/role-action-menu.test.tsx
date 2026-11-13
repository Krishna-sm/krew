import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { RoleSummaryResponse } from "../types"
import { RoleActionMenu } from "./role-action-menu"

vi.mock("@/lib/access-control", () => ({
  HasPermission: ({ children }: { children: React.ReactNode }) => children,
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  accessibilityLabel?: string
}

type TestElement = React.ReactElement<TestProps>

const mockRole: RoleSummaryResponse = {
  id: "role-1",
  name: "Custom Role",
  locked: false,
  memberCount: 3,
}

describe("RoleActionMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns null if role is null", () => {
    const element = RoleActionMenu({
      role: null,
    })
    expect(element).toBeNull()
  })

  it("renders Menu with trigger and content", () => {
    const onEditPress = vi.fn()
    const onDeletePress = vi.fn()

    const element = RoleActionMenu({
      role: mockRole,
      onEditPress,
      onDeletePress,
    }) as TestElement

    expect(element).toBeDefined()
    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBeGreaterThanOrEqual(2)

    const trigger = children[0]!
    expect(trigger.props.testID).toBe("role-actions-button-role-1")
  })

  it("renders with custom trigger if provided", () => {
    const customTrigger = React.createElement("div", {
      testID: "custom-trigger-node",
    })
    const element = RoleActionMenu({
      role: mockRole,
      trigger: customTrigger,
    }) as TestElement

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const trigger = children[0]!
    expect(trigger.props.children).toBe(customTrigger)
  })
})
