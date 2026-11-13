import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { Button } from "./button"
import { InputGroup } from "./input"
import { Search, type SearchProps } from "./search"

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  className?: string
  testID?: string
  disabled?: boolean
  name?: string
  value?: string
  placeholder?: string
  accessibilityLabel?: string
  returnKeyType?: string
  onChangeText?: (text: string) => void
  onPress?: () => void
}>

function renderSearch(props: Partial<SearchProps> = {}) {
  const root = Search({
    value: "",
    onChangeText: vi.fn(),
    onClear: vi.fn(),
    clearLabel: "Clear search",
    ...props,
  }) as TestElement
  const [group, results] = React.Children.toArray(
    root.props.children
  ) as TestElement[]
  if (!group) throw new Error("Search: no InputGroup")
  const parts = React.Children.toArray(group.props.children) as TestElement[]
  const part = (index: number) => {
    const found = parts[index]
    if (!found) throw new Error(`Search: no child at ${index}`)
    return found
  }
  return {
    root,
    group,
    prefix: part(0),
    input: part(1),
    suffix: parts[2],
    results,
  }
}

describe("Search (Native)", () => {
  it("renders a pill InputGroup with a search icon prefix", () => {
    const { root, group, prefix } = renderSearch({ wrapperClassName: "mt-2" })

    expect(root.props.testID).toBe("search")
    expect(root.props.className).toContain("mt-2")
    expect(group.type).toBe(InputGroup)
    expect(group.props.className).toContain("rounded-chip")
    expect((prefix.props.children as TestElement).props.name).toBe("Search")
  })

  it("passes value, typing and input props through to the field", () => {
    const onChangeText = vi.fn()
    const { input } = renderSearch({
      value: "ana",
      onChangeText,
      placeholder: "Search employees...",
      accessibilityLabel: "Search employees",
      testID: "employees-search",
    })

    expect(input.props.value).toBe("ana")
    expect(input.props.placeholder).toBe("Search employees...")
    expect(input.props.accessibilityLabel).toBe("Search employees")
    expect(input.props.returnKeyType).toBe("search")
    expect(input.props.testID).toBe("employees-search-input")

    input.props.onChangeText?.("anan")
    expect(onChangeText).toHaveBeenCalledWith("anan")
  })

  it("hides the clear button while the value is empty", () => {
    const { suffix } = renderSearch({ value: "" })

    expect(suffix).toBeUndefined()
  })

  it("shows a labelled clear button that calls onClear once there is a value", () => {
    const onClear = vi.fn()
    const { suffix } = renderSearch({ value: "ana", onClear })
    const clear = suffix?.props.children as TestElement

    expect(clear.type).toBe(Button)
    expect(clear.props.accessibilityLabel).toBe("Clear search")
    expect(clear.props.testID).toBe("search-clear")

    clear.props.onPress?.()
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it("disables the group and hides the clear button when disabled", () => {
    const { group, suffix } = renderSearch({ value: "ana", disabled: true })

    expect(group.props.disabled).toBe(true)
    expect(suffix).toBeUndefined()
  })

  it("shows the results label below the field once the query is not blank", () => {
    const { results } = renderSearch({
      value: "ana",
      resultsLabel: 'Search results for "ana"',
    })

    expect(results?.props.testID).toBe("search-results")
    expect(results?.props.children).toBe('Search results for "ana"')
  })

  it("hides the results label while the query is blank", () => {
    const { results } = renderSearch({
      value: "  ",
      resultsLabel: 'Search results for ""',
    })

    expect(results).toBeUndefined()
  })
})
