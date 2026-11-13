import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { Search, type SearchProps } from "./search"

function ControlledSearch(props: Partial<SearchProps>) {
  const [value, setValue] = React.useState(props.value ?? "")

  return (
    <View className="bg-bg p-4">
      <Search
        placeholder="Search employees"
        accessibilityLabel="Search employees"
        clearLabel="Clear search"
        resultsLabel={`Search results for "${value.trim()}"`}
        {...props}
        value={value}
        onChangeText={setValue}
        onClear={() => setValue("")}
      />
    </View>
  )
}

const meta = {
  title: "Components/Search",
  component: ControlledSearch,
} satisfies Meta<typeof ControlledSearch>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithValue: Story = {
  args: { value: "Ananya" },
}

export const Disabled: Story = {
  args: { value: "Ananya", disabled: true },
}
