import { COUNTRY_LIST, getCountry } from "@krew/infra/phoneNumber"
import * as React from "react"
import { View, type GestureResponderEvent } from "react-native"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  useCountryPicker,
  type CountryPickerContextValue,
} from "../internal/country-picker"
import {
  CountryPicker,
  CountryPickerContent,
  CountryPickerList,
  CountryPickerRoot,
  CountryPickerTrigger,
} from "./country-picker"
import { Typography } from "./typography"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

let currentContext: CountryPickerContextValue | null = null

function setupHooks(contextOverride?: CountryPickerContextValue | null) {
  currentContext = contextOverride ?? null
  const stateStore = new Map<number, unknown>()
  let stateIdx = 0

  if (internals) {
    internals.H = {
      useState: (init: unknown) => {
        const id = stateIdx++
        if (!stateStore.has(id)) {
          stateStore.set(
            id,
            typeof init === "function" ? (init as () => unknown)() : init
          )
        }
        const setter = vi.fn((next: unknown) => {
          stateStore.set(
            id,
            typeof next === "function"
              ? (next as (prev: unknown) => unknown)(stateStore.get(id))
              : next
          )
        })
        return [stateStore.get(id), setter]
      },
      useCallback: (fn: unknown) => fn,
      useMemo: (fn: () => unknown) => fn(),
      useRef: <T,>(current: T) => ({ current }),
      useContext: () => currentContext,
    }
  }
}

beforeEach(() => {
  setupHooks()
})

afterEach(() => {
  if (internals) internals.H = null
  currentContext = null
})

type TestNode = React.ReactElement<Record<string, unknown>>

describe("CountryPicker (Native)", () => {
  it("throws when useCountryPicker is used outside provider", () => {
    setupHooks(null)
    expect(() => {
      useCountryPicker()
    }).toThrow(
      "useCountryPicker must be used within a <CountryPicker> provider."
    )
  })

  it("provides default context with India ('IN') and ordered countries", () => {
    // Mock Context.Provider execution
    const root = CountryPickerRoot({
      defaultValue: "IN",
      preferredCountries: ["IN"],
      children: null,
    })

    const providerValue = (root.props as { value: CountryPickerContextValue })
      .value
    expect(providerValue).toBeDefined()
    expect(providerValue.value).toBe("IN")
    expect(providerValue.selectedCountry?.name).toBe("India")
    expect(providerValue.selectedCountry?.dial).toBe("+91")
    expect(providerValue.selectedCountry?.flag).toBe("🇮🇳")
    expect(providerValue.countries.length).toBe(9)
    expect(providerValue.countries[0]?.code).toBe("IN")
  })

  it("orders preferred countries first and remaining countries alphabetically", () => {
    const root = CountryPickerRoot({
      preferredCountries: ["US", "GB"],
      children: null,
    })

    const providerValue = (root.props as { value: CountryPickerContextValue })
      .value
    expect(providerValue.countries[0]?.code).toBe("US")
    expect(providerValue.countries[1]?.code).toBe("GB")

    // The remaining countries must be sorted A-Z by name
    const remainingNames = providerValue.countries.slice(2).map((c) => c.name)
    const sortedRemaining = [...remainingNames].sort((a, b) =>
      a.localeCompare(b)
    )
    expect(remainingNames).toEqual(sortedRemaining)
  })

  it("Trigger sets accessibilityRole=button and default accessibilityLabel", () => {
    const mockContext: CountryPickerContextValue = {
      value: "IN",
      selectedCountry: getCountry("IN"),
      open: false,
      setOpen: vi.fn(),
      countries: COUNTRY_LIST,
      selectCountry: vi.fn(),
      disabled: false,
    }
    setupHooks(mockContext)

    const trigger = CountryPickerTrigger({
      children: <Typography>Select</Typography>,
    })

    expect(trigger.props.testID).toBe("country-picker-trigger")
    expect(trigger.props.variant).toBe("secondary")
    expect(trigger.props.accessibilityLabel).toBe(
      "Country, India, double tap to change"
    )
  })

  it("Trigger supports custom accessibilityLabel and opens sheet on press", () => {
    const setOpen = vi.fn()
    const mockContext: CountryPickerContextValue = {
      value: "IN",
      selectedCountry: getCountry("IN"),
      open: false,
      setOpen,
      countries: COUNTRY_LIST,
      selectCountry: vi.fn(),
      disabled: false,
    }
    setupHooks(mockContext)

    const trigger = CountryPickerTrigger({
      accessibilityLabel: "Choose phone country",
      children: <Typography>Select</Typography>,
    })

    expect(trigger.props.accessibilityLabel).toBe("Choose phone country")
    trigger.props.onPress?.({} as GestureResponderEvent)
    expect(setOpen).toHaveBeenCalledWith(true)
  })

  it("CountryPickerList renders each country as Button row with Flag and Name and RadioButton", () => {
    const mockContext: CountryPickerContextValue = {
      value: "IN",
      selectedCountry: getCountry("IN"),
      open: true,
      setOpen: vi.fn(),
      countries: COUNTRY_LIST,
      selectCountry: vi.fn(),
      disabled: false,
    }
    setupHooks(mockContext)

    const list = CountryPickerList({})
    expect(list.props.testID).toBe("country-picker-list")

    const rows = React.Children.toArray(list.props.children) as TestNode[]
    expect(rows.length).toBe(9)

    // First row is India (default selected)
    const inRow = rows[0] as TestNode
    expect(inRow.props.testID).toBe("country-item-IN")
    expect(inRow.props.variant).toBe("ghost")
    expect(inRow.props.accessibilityLabel).toBe("India")

    // Check row inner children: Flag+Text container, and RadioIndicator
    const rowChildren = React.Children.toArray(
      inRow.props.children as React.ReactNode
    ) as TestNode[]
    expect(rowChildren.length).toBe(2)

    // Second row (United States) is unselected
    const secondRow = rows[1] as TestNode
    expect(secondRow.props.testID).toBe("country-item-US")
    expect(secondRow.props.variant).toBe("ghost")
    expect(secondRow.props.accessibilityLabel).toBe("United States")
  })

  it("selecting a country calls onValueChange and updates selection", () => {
    const onValueChange = vi.fn()
    const root = CountryPickerRoot({
      value: "IN",
      onValueChange,
      children: null,
    })

    const providerValue = (root.props as { value: CountryPickerContextValue })
      .value
    expect(providerValue.value).toBe("IN")
    providerValue.selectCountry("US")
    expect(onValueChange).toHaveBeenCalledWith("US")
  })

  it("Content renders BottomSheet structure", () => {
    const mockContext: CountryPickerContextValue = {
      value: "IN",
      selectedCountry: getCountry("IN"),
      open: true,
      setOpen: vi.fn(),
      countries: COUNTRY_LIST,
      selectCountry: vi.fn(),
      disabled: false,
    }
    setupHooks(mockContext)

    const content = CountryPickerContent({
      title: "Choose Country",
      children: <View testID="list-placeholder" />,
    })

    expect(content.props.snapPoints).toEqual(["60%", "90%"])
    const sheetChildren = React.Children.toArray(
      content.props.children
    ) as TestNode[]
    expect(sheetChildren.length).toBe(4) // Backdrop, Handle, Header, Body

    // Body provides CountryPickerContext across portal boundary to children
    const body = sheetChildren[3] as TestNode
    const provider = body.props.children as TestNode
    expect(provider.props.value).toBe(mockContext)
  })

  it("exports compound parts on CountryPicker", () => {
    expect(CountryPicker.Trigger).toBe(CountryPickerTrigger)
    expect(CountryPicker.Content).toBe(CountryPickerContent)
    expect(CountryPicker.List).toBe(CountryPickerList)
  })
})
