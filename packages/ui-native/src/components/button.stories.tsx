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

function ButtonDocumentationScreen() {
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
      {/* Header & Introduction */}
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Button Primitive
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 1: Button. Styled with Tailwind
          semantic token classes, strictly typed without context overhead.
        </Typography>
      </View>

      {/* Architecture & Principles */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Core Principles
          </Typography>
        </View>

        <View className="gap-3">
          <View className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              1. Context-Free Architecture
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Unlike web which uses wrapper subcomponents, mobile avoids React
              Context to prevent unnecessary re-render overhead and maximize
              touch responsiveness on native gestures.
            </Typography>
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              2. Typographic Scale Integration
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              The button label internally uses the Typography primitive with
              automatic scale mapping (caption-12-medium for sm, body-14-medium
              for md, subhead-16 for lg) and Outfit fonts.
            </Typography>
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              3. ESLint Enforced
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Raw Button, TouchableOpacity, and TouchableHighlight from
              'react-native' are restricted by ESLint, mandating the use of this
              standardized primitive.
            </Typography>
          </View>
        </View>
      </View>

      {/* Variants */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Variants & Tokens
          </Typography>
        </View>

        <View className="gap-4">
          <View className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="text">
              Primary Variant
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mb-3 mt-0.5"
            >
              Background: brand-strong • Text/Icon: surface (Light) / bg (Dark)
            </Typography>
            <Button variant="primary" label="Primary Action" icon="Plus" />
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="text">
              Secondary Variant
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mb-3 mt-0.5"
            >
              Background: surface • Border: 1px border-border • Text/Icon: text
            </Typography>
            <Button
              variant="secondary"
              label="Secondary Action"
              icon="Filter"
            />
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="text">
              Ghost Variant
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mb-3 mt-0.5"
            >
              Background: transparent • Text/Icon: brand-text • Pressed:
              brand-soft
            </Typography>
            <Button variant="ghost" label="Ghost Action" icon="Heart" />
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="text">
              Destructive Variant
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mb-3 mt-0.5"
            >
              Background: status-rejected-bg • Text/Icon: status-rejected
            </Typography>
            <Button
              variant="destructive"
              label="Destructive Action"
              icon="XCircle"
            />
          </View>
        </View>
      </View>

      {/* Sizes */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Sizes & Scale
          </Typography>
        </View>

        <View className="gap-3">
          {sizes.map((s) => (
            <View
              key={s}
              className="rounded-card border border-border bg-surface p-4"
            >
              <Typography variant="body-14-medium" color="text">
                Size {s.toUpperCase()}
              </Typography>
              <Typography
                variant="caption-12"
                color="text-muted"
                className="mb-3 mt-0.5"
              >
                {s === "sm"
                  ? "Height: 36px • Padding: 8px 14px • Text: caption-12-medium • Icon: 20px"
                  : s === "md"
                    ? "Height: 44px • Padding: 10px 18px • Text: body-14-medium • Icon: 20px"
                    : "Height: 52px • Padding: 14px 24px • Text: subhead-16 • Icon: 22px"}
              </Typography>
              <Button
                variant="primary"
                size={s}
                label={`Button ${s.toUpperCase()}`}
                icon="CalendarCheck"
              />
            </View>
          ))}
        </View>
      </View>

      {/* Icon Positioning */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Icon Positioning
          </Typography>
        </View>

        <View className="gap-3">
          <Button
            variant="secondary"
            label="Left Icon"
            icon="Search"
            iconPosition="left"
          />
          <Button
            variant="secondary"
            label="Right Icon"
            icon="ChevronRight"
            iconPosition="right"
          />
        </View>
      </View>

      {/* Loading States */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Loading States
          </Typography>
        </View>

        <View className="gap-3">
          <View className="rounded-card border border-border bg-surface p-4">
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mb-2"
            >
              Default ActivityIndicator on Left (keeps label visible)
            </Typography>
            <Button
              variant="primary"
              label="Submitting..."
              loading
              loadingPosition="left"
            />
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mb-2"
            >
              Default ActivityIndicator on Right (keeps label visible)
            </Typography>
            <Button
              variant="secondary"
              label="Saving changes..."
              loading
              loadingPosition="right"
            />
          </View>
        </View>
      </View>

      {/* Disabled States */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Disabled States
          </Typography>
        </View>

        <View className="gap-3">
          {variants.map((v) => (
            <Button
              key={v}
              variant={v}
              label={`Disabled ${v.charAt(0).toUpperCase() + v.slice(1)}`}
              icon="Plus"
              disabled
            />
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

export const Documentation: Story = {
  render: () => <ButtonDocumentationScreen />,
}

export const Default: Story = {
  args: {
    variant: "primary",
    size: "md",
    label: "Apply Leave",
    icon: "Plus",
    disabled: false,
    loading: false,
  },
  render: (args) => <Button {...args} />,
}
