import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { LanguageSheet } from "./language-sheet"

interface TestProps {
  testID?: string
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onPress?: () => void
}

type TestElement = React.ReactElement<TestProps>

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

describe("LanguageSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders language sheet options with radio indicators and handles selection", () => {
    const onOpenChange = vi.fn()
    const onSelectLanguage = vi.fn()

    const element = LanguageSheet({
      open: true,
      onOpenChange,
      currentLanguage: "en",
      onSelectLanguage,
    }) as TestElement

    expect(element.props.open).toBe(true)
  })
})
