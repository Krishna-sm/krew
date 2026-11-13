import * as React from "react"
import { View } from "react-native"
import { describe, expect, it } from "vitest"

import { SettingSection } from "./setting-section"

interface TestProps {
  testID?: string
  children?: React.ReactNode
}

type TestElement = React.ReactElement<TestProps>

describe("SettingSection", () => {
  it("renders with title and child elements", () => {
    const childElement = <View testID="test-child" />
    const element = SettingSection({
      title: "Preferences",
      children: childElement,
    }) as TestElement

    expect(element.props.testID).toBe("setting-section-preferences")

    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(2)
  })

  it("uses custom testID if provided", () => {
    const element = SettingSection({
      title: "Account",
      children: null,
      testID: "custom-section",
    }) as TestElement

    expect(element.props.testID).toBe("custom-section")
  })
})
