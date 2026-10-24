import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"
import { Button, type ButtonVariant } from "./button"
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
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Core Principles
          </Typography>
        </View>

        <View className="gap-4">
          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              1. Context-Free Architecture
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Unlike web which uses wrapper subcomponents, mobile avoids React
              Context to prevent unnecessary re-render overhead and maximize
              touch responsiveness on native gestures.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              2. Typographic Scale Integration
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              The button label internally uses the Typography primitive with
              automatic scale mapping (caption-12-medium for sm, body-14-medium
              for md, subhead-16 for lg) and Outfit fonts.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              3. ESLint Enforced
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Raw Button, TouchableOpacity, and TouchableHighlight from
              'react-native' are restricted by ESLint, mandating the use of this
              standardized primitive.
            </Typography>
          </View>
        </View>
      </View>

      {/* Semantic Variants Group */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Variants
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Semantic color hierarchies mapped to design tokens
          </Typography>
        </View>

        <View className="gap-4">
          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Typography variant="body-14-medium" color="text">
                Primary
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                brand-strong • solid fill
              </Typography>
            </View>
            <Button variant="primary" label="Primary Action" icon="Plus" />
          </View>

          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Typography variant="body-14-medium" color="text">
                Secondary
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                surface • 1px border-border
              </Typography>
            </View>
            <Button
              variant="secondary"
              label="Secondary Action"
              icon="Filter"
            />
          </View>

          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Typography variant="body-14-medium" color="text">
                Ghost
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                transparent • brand-text
              </Typography>
            </View>
            <Button variant="ghost" label="Ghost Action" icon="Heart" />
          </View>

          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Typography variant="body-14-medium" color="text">
                Destructive
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                status-rejected-bg • status-rejected
              </Typography>
            </View>
            <Button
              variant="destructive"
              label="Destructive Action"
              icon="XCircle"
            />
          </View>
        </View>
      </View>

      {/* Sizes Group */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Sizes & Scale
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Touch targets standardized to 36px, 44px, and 52px heights
          </Typography>
        </View>

        <View className="gap-4">
          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Typography variant="body-14-medium" color="text">
                Small (sm)
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                h-9 (36px) • px-3.5 • caption-12-medium • icon 20px
              </Typography>
            </View>
            <Button
              variant="primary"
              size="sm"
              label="Button Small"
              icon="CalendarCheck"
            />
          </View>

          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Typography variant="body-14-medium" color="text">
                Medium (md - Default)
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                h-11 (44px) • px-4.5 • body-14-medium • icon 20px
              </Typography>
            </View>
            <Button
              variant="primary"
              size="md"
              label="Button Medium"
              icon="CalendarCheck"
            />
          </View>

          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Typography variant="body-14-medium" color="text">
                Large (lg)
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                h-13 (52px) • px-6 • subhead-16 • icon 22px
              </Typography>
            </View>
            <Button
              variant="primary"
              size="lg"
              label="Button Large"
              icon="CalendarCheck"
            />
          </View>
        </View>
      </View>

      {/* Icon Layouts Group */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Icon Layouts
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Configurable leading or trailing icons from Lucide registry
          </Typography>
        </View>

        <View className="gap-3">
          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Leading icon (iconPosition="left")
            </Typography>
            <Button
              variant="secondary"
              label="Search Directory"
              icon="Search"
              iconPosition="left"
            />
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Trailing icon (iconPosition="right")
            </Typography>
            <Button
              variant="secondary"
              label="Proceed to Next Step"
              icon="ChevronRight"
              iconPosition="right"
            />
          </View>
        </View>
      </View>

      {/* Loading States Group */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Loading States
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Platform ActivityIndicator retains label visibility while preventing
            interaction
          </Typography>
        </View>

        <View className="gap-3">
          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Left Indicator (loadingPosition="left")
            </Typography>
            <Button
              variant="primary"
              label="Submitting request..."
              loading
              loadingPosition="left"
            />
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Right Indicator (loadingPosition="right")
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

      {/* Disabled States Group */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Disabled States
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Opacity reduced to 0.4 with touch handling disabled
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

      {/* Action Groups & Pairings */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Button Groups & Pairings
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Common mobile button grouping patterns for modals, forms, and
            dialogs
          </Typography>
        </View>

        <View className="gap-4">
          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Confirmation Row (Secondary + Primary)
            </Typography>
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button variant="secondary" label="Cancel" />
              </View>
              <View className="flex-1">
                <Button variant="primary" label="Save Leave" icon="Check" />
              </View>
            </View>
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Destructive Confirmation Row (Ghost + Destructive)
            </Typography>
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button variant="ghost" label="Keep Request" />
              </View>
              <View className="flex-1">
                <Button variant="destructive" label="Withdraw" icon="XCircle" />
              </View>
            </View>
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Vertical Action Stack
            </Typography>
            <View className="gap-2">
              <Button
                variant="primary"
                label="Submit for Approval"
                icon="CalendarCheck"
              />
              <Button variant="ghost" label="Save as Draft" />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <ButtonDocumentationScreen />,
}
