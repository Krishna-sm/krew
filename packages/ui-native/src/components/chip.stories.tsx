import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"
import { Chip } from "./chip"
import { Typography } from "./typography"

const meta = {
  title: "Components/Chip",
  component: Chip,
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

function ChipDocumentationScreen() {
  const [selectedFilter, setSelectedFilter] = React.useState<string>("all")
  const [appliedFilters, setAppliedFilters] = React.useState<string[]>([
    "Department: Engineering",
    "Designation: Lead",
    "Status: Active",
  ])

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      {/* Header */}
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Chip Primitive
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Interactive compact selection and filter tokens adhering to
          docs/design.md. Used for category toggles, applied filters, and
          compact actions.
        </Typography>
      </View>

      {/* Filter Chips (Single Select Group) */}
      <View className="mb-6 gap-2">
        <Typography variant="heading-20" color="text">
          Filter Chips (Toggleable)
        </Typography>
        <Typography variant="caption-12" color="text-muted">
          Pill buttons with active brand background and togglebutton semantics.
        </Typography>
        <View className="flex-row flex-wrap gap-2 pt-2">
          {["all", "engineering", "design", "marketing"].map((cat) => (
            <Chip
              key={cat}
              label={cat.charAt(0).toUpperCase() + cat.slice(1)}
              selected={selectedFilter === cat}
              onPress={() => setSelectedFilter(cat)}
            />
          ))}
        </View>
      </View>

      {/* Removable / Input Chips */}
      <View className="mb-6 gap-2">
        <Typography variant="heading-20" color="text">
          Removable / Applied Filter Chips
        </Typography>
        <Typography variant="caption-12" color="text-muted">
          Chips with a trailing dismiss button for active filters.
        </Typography>
        <View className="flex-row flex-wrap gap-2 pt-2">
          {appliedFilters.map((item) => (
            <Chip
              key={item}
              label={item}
              variant="input"
              onRemove={() =>
                setAppliedFilters((prev) => prev.filter((f) => f !== item))
              }
            />
          ))}
        </View>
      </View>

      {/* Action / Ghost Chips */}
      <View className="mb-6 gap-2">
        <Typography variant="heading-20" color="text">
          Ghost & Action Chips
        </Typography>
        <Typography variant="caption-12" color="text-muted">
          Transparent borderless chips with icons for "+ More" and "Clear".
        </Typography>
        <View className="flex-row flex-wrap gap-2 pt-2">
          <Chip
            variant="ghost"
            icon="Plus"
            label="25 More"
            onPress={() => {}}
          />
          <Chip
            variant="ghost"
            icon="X"
            label="Clear Filter"
            onPress={() => {}}
          />
        </View>
      </View>

      {/* Sizes */}
      <View className="mb-6 gap-2">
        <Typography variant="heading-20" color="text">
          Sizes (sm vs md)
        </Typography>
        <View className="flex-row items-center gap-2 pt-2">
          <Chip size="sm" label="Small (28px)" selected onPress={() => {}} />
          <Chip size="md" label="Medium (32px)" selected onPress={() => {}} />
        </View>
      </View>

      {/* Disabled */}
      <View className="mb-6 gap-2">
        <Typography variant="heading-20" color="text">
          Disabled State
        </Typography>
        <View className="flex-row items-center gap-2 pt-2">
          <Chip label="Disabled Filter" disabled onPress={() => {}} />
          <Chip
            label="Disabled Selected"
            selected
            disabled
            onPress={() => {}}
          />
        </View>
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <ChipDocumentationScreen />,
}
