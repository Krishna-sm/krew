import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ReportingManagerScreen } from "./reporting-manager-screen"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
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
      if (key === "common.profile.noDesignation") return "No designation"
      if (key === "common.profile.noDepartment") return "No department"
      if (key === "common.profile.designation") return "Designation"
      if (key === "common.profile.department") return "Department"
      if (key === "common.profile.email") return "Email"
      if (key === "common.profile.phone") return "Mobile Number"
      if (key === "common.actions.back") return "Back"
      return key
    },
  }),
}))

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

describe("ReportingManagerScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders skeleton when loading", () => {
    const element = ReportingManagerScreen({
      manager: null,
      isLoading: true,
      onBack: vi.fn(),
    })

    expect(
      findByTestID(element, "reporting-manager-screen-loading")
    ).toBeDefined()
    expect(
      findByTestID(element, "reporting-manager-screen-details")
    ).toBeUndefined()
  })

  it("renders root fallback cleanly when manager is null and handles back press", () => {
    const onBack = vi.fn()
    const element = ReportingManagerScreen({
      manager: null,
      isLoading: false,
      onBack,
    })

    const emptyNode = findByTestID(element, "reporting-manager-screen-empty")
    expect(emptyNode).toBeDefined()
    expect(collectText(emptyNode)).toContain(
      "Root account — no reporting manager"
    )

    const backButton = findByTestID(element, "reporting-manager-back-button")
    backButton?.props.onPress?.()
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it("renders all public manager fields when manager is provided", () => {
    const element = ReportingManagerScreen({
      manager: {
        id: "00000000-0000-4000-8000-000000000010",
        name: "Priya Nair",
        designation: "Engineering Manager",
        department: "Engineering",
        email: "priya@krew.test",
        phoneNumber: "+919876543210",
      },
      isLoading: false,
      onBack: vi.fn(),
    })

    expect(
      collectText(findByTestID(element, "reporting-manager-screen-name"))
    ).toBe("Priya Nair")
    expect(
      collectText(findByTestID(element, "reporting-manager-screen-designation"))
    ).toBe("Engineering Manager")
    expect(
      collectText(
        findByTestID(element, "reporting-manager-screen-detail-designation")
      )
    ).toBe("Engineering Manager")
    expect(
      collectText(findByTestID(element, "reporting-manager-screen-department"))
    ).toBe("Engineering")
    expect(
      collectText(findByTestID(element, "reporting-manager-screen-email"))
    ).toBe("priya@krew.test")
    expect(
      collectText(findByTestID(element, "reporting-manager-screen-phone"))
    ).toBe("+919876543210")
  })

  it("falls back cleanly when manager designation and department are null", () => {
    const element = ReportingManagerScreen({
      manager: {
        id: "00000000-0000-4000-8000-000000000001",
        name: "Super Admin",
        designation: null,
        department: null,
        email: "admin@krew.test",
        phoneNumber: "+919988776655",
      },
      isLoading: false,
      onBack: vi.fn(),
    })

    expect(
      collectText(findByTestID(element, "reporting-manager-screen-designation"))
    ).toBe("No designation")
    expect(
      collectText(findByTestID(element, "reporting-manager-screen-department"))
    ).toBe("No department")
  })
})
