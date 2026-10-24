import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"
import { Button, type ButtonSize, type ButtonVariant } from "./button"
import { Typography } from "./typography"

const meta = {
  title: "Components/Button",
  component: Button,
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

function ButtonGallery() {
  const variants: ButtonVariant[] = [
    "primary",
    "secondary",
    "ghost",
    "destructive",
  ]
  const sizes: ButtonSize[] = ["sm", "md", "lg"]

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Button Component
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 1: Button with semantic token
          classes, strictly typed without context overhead.
        </Typography>
      </View>

      {/* Variants */}
      <View className="mb-8">
        <Typography variant="heading-20" color="text" className="mb-3">
          Variants
        </Typography>
        <View className="gap-3">
          {variants.map((v) => (
            <Button
              key={v}
              variant={v}
              label={`${v.charAt(0).toUpperCase() + v.slice(1)} Action`}
              icon="Plus"
            />
          ))}
        </View>
      </View>

      {/* Sizes */}
      <View className="mb-8">
        <Typography variant="heading-20" color="text" className="mb-3">
          Sizes
        </Typography>
        <View className="gap-3">
          {sizes.map((s) => (
            <Button
              key={s}
              variant="primary"
              size={s}
              label={`Size ${s.toUpperCase()}`}
              icon="CalendarCheck"
            />
          ))}
        </View>
      </View>

      {/* Icon Positioning */}
      <View className="mb-8">
        <Typography variant="heading-20" color="text" className="mb-3">
          Icon Positioning
        </Typography>
        <View className="gap-3">
          <Button
            variant="secondary"
            label="Icon Left"
            icon="Search"
            iconPosition="left"
          />
          <Button
            variant="secondary"
            label="Icon Right"
            icon="ChevronRight"
            iconPosition="right"
          />
        </View>
      </View>

      {/* Loading States */}
      <View className="mb-8">
        <Typography variant="heading-20" color="text" className="mb-3">
          Loading States (Default ActivityIndicator)
        </Typography>
        <View className="gap-3">
          <Button
            variant="primary"
            label="Loading Left"
            loading
            loadingPosition="left"
          />
          <Button
            variant="secondary"
            label="Loading Right"
            loading
            loadingPosition="right"
          />
        </View>
      </View>

      {/* Disabled States */}
      <View className="mb-8">
        <Typography variant="heading-20" color="text" className="mb-3">
          Disabled States
        </Typography>
        <View className="gap-3">
          {variants.map((v) => (
            <Button
              key={v}
              variant={v}
              label={`Disabled ${v}`}
              icon="Plus"
              disabled
            />
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <ButtonGallery />,
}
