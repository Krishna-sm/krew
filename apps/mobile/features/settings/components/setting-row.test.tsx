import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { SettingRow } from "./setting-row"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  disabled?: boolean
  accessibilityLabel?: string
  checked?: boolean
}

type TestElement = React.ReactElement<TestProps>

describe("SettingRow", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders navigation variant with title, icon, value, and chevron", () => {
    const onPress = vi.fn()
    const element = SettingRow({
      icon: "Languages",
      title: "Language",
      value: "English",
      onPress,
    }) as TestElement

    expect(element.props.testID).toBe("setting-row-language")
    expect(element.props.accessibilityLabel).toBe("Language, English")
    expect(element.props.disabled).toBe(false)

    element.props.onPress?.()
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("renders switch variant with toggle switch", () => {
    const onCheckedChange = vi.fn()
    const element = SettingRow({
      variant: "switch",
      icon: "Palette",
      title: "Theme",
      checked: true,
      onCheckedChange,
    }) as TestElement

    expect(element.props.testID).toBe("setting-row-theme")
    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(2)
  })

  it("renders disabled state", () => {
    const onPress = vi.fn()
    const element = SettingRow({
      icon: "Bell",
      title: "Notifications",
      disabled: true,
      onPress,
    }) as TestElement

    expect(element.props.disabled).toBe(true)
  })
})
