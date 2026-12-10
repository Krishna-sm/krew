import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ReportingManagerCard } from "./reporting-manager-card"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  accessibilityRole?: string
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

function collectText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (!React.isValidElement<TestProps>(node)) return ""
  return React.Children.toArray(node.props.children).map(collectText).join("")
}

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => {
      if (key === "common.profile.reportingManager") return "Reporting Manager"
      if (key === "common.profile.noReportingManager") {
        return "Root account — no reporting manager"
      }
      if (key === "common.status.loading") return "Loading..."
      return key
    },
  }),
}))

describe("ReportingManagerCard", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders skeleton when loading", () => {
    const element = ReportingManagerCard({
      manager: null,
      isLoading: true,
    })

    expect(
      findByTestID(element, "profile-reporting-manager-card-loading")
    ).toBeDefined()
  })

  it("renders summary and navigates when pressed", () => {
    const onPress = vi.fn()
    const element = ReportingManagerCard({
      manager: {
        id: "00000000-0000-4000-8000-000000000010",
        name: "Priya Nair",
        designation: "Engineering Manager",
        department: "Engineering",
        email: "priya@krew.test",
        phoneNumber: "+919876543210",
      },
      isLoading: false,
      onPress,
    }) as TestElement

    expect(element.props.accessibilityRole).toBe("link")
    expect(
      collectText(
        findByTestID(element, "profile-reporting-manager-card-summary")
      )
    ).toBe("Priya Nair · Engineering Manager")

    element.props.onPress?.()
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("renders root fallback cleanly when manager is null", () => {
    const onPress = vi.fn()
    const element = ReportingManagerCard({
      manager: null,
      isLoading: false,
      onPress,
    }) as TestElement

    const emptyNode = findByTestID(
      element,
      "profile-reporting-manager-card-empty"
    )
    expect(emptyNode).toBeDefined()
    expect(collectText(emptyNode)).toBe("Root account — no reporting manager")

    element.props.onPress?.()
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
