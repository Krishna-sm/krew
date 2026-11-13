import type { ButtonVariant } from "@krew/ui-shared/button"
import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"

import { Button } from "./button"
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
          semantic token classes, built with compound subcomponents Button.Label
          and Button.Icon.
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
              1. Compound Architecture via ButtonContext
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Button uses ButtonContext to expose compound subcomponents
              Button.Label and Button.Icon. Developers have full flexibility to
              arrange leading icons, trailing icons, dual icons, or custom
              views.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              2. Typographic Scale Integration
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Button.Label internally maps to the Typography primitive with
              automatic scale resolution (caption-12-medium for sm,
              body-14-medium for md, subhead-16 for lg) and Geist fonts.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              3. Linter Enforced
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Raw Button, TouchableOpacity, TouchableHighlight, and Pressable
              from &apos;react-native&apos; are restricted by Oxlint, mandating
              the use of this standardized primitive.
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
            <Button variant="primary">
              <Button.Icon name="Plus" />
              <Button.Label>Primary Action</Button.Label>
            </Button>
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
            <Button variant="secondary">
              <Button.Icon name="Filter" />
              <Button.Label>Secondary Action</Button.Label>
            </Button>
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
            <Button variant="ghost">
              <Button.Icon name="Heart" />
              <Button.Label>Ghost Action</Button.Label>
            </Button>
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
            <Button variant="destructive">
              <Button.Icon name="XCircle" />
              <Button.Label>Destructive Action</Button.Label>
            </Button>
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
            <Button variant="primary" size="sm">
              <Button.Icon name="CalendarCheck" />
              <Button.Label>Button Small</Button.Label>
            </Button>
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
            <Button variant="primary" size="md">
              <Button.Icon name="CalendarCheck" />
              <Button.Label>Button Medium</Button.Label>
            </Button>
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
            <Button variant="primary" size="lg">
              <Button.Icon name="CalendarCheck" />
              <Button.Label>Button Large</Button.Label>
            </Button>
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
            Configurable leading, trailing, or dual icons via pure composition
          </Typography>
        </View>

        <View className="gap-3">
          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Leading icon (&lt;Button.Icon /&gt; before &lt;Button.Label /&gt;)
            </Typography>
            <Button variant="secondary">
              <Button.Icon name="Search" />
              <Button.Label>Search Directory</Button.Label>
            </Button>
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Trailing icon (&lt;Button.Label /&gt; before &lt;Button.Icon
              /&gt;)
            </Typography>
            <Button variant="secondary">
              <Button.Label>Proceed to Next Step</Button.Label>
              <Button.Icon name="ChevronRight" />
            </Button>
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Dual icons (leading glyph + label + trailing glyph)
            </Typography>
            <Button variant="ghost" size="sm">
              <Button.Icon name="Sparkle" />
              <Button.Label>AI Generate</Button.Label>
              <Button.Icon name="CaretDown" />
            </Button>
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
              Left Indicator (loadingPosition=&quot;left&quot;)
            </Typography>
            <Button variant="primary" loading loadingPosition="left">
              <Button.Label>Submitting request...</Button.Label>
            </Button>
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Right Indicator (loadingPosition=&quot;right&quot;)
            </Typography>
            <Button variant="secondary" loading loadingPosition="right">
              <Button.Label>Saving changes...</Button.Label>
            </Button>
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
            Opacity reduced to 0.5 with touch handling disabled
          </Typography>
        </View>

        <View className="gap-3">
          {variants.map((v) => (
            <Button key={v} variant={v} disabled>
              <Button.Icon name="Plus" />
              <Button.Label>{`Disabled ${v.charAt(0).toUpperCase() + v.slice(1)}`}</Button.Label>
            </Button>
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
                <Button variant="secondary">
                  <Button.Label>Cancel</Button.Label>
                </Button>
              </View>
              <View className="flex-1">
                <Button variant="primary">
                  <Button.Icon name="Check" />
                  <Button.Label>Save Leave</Button.Label>
                </Button>
              </View>
            </View>
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Destructive Confirmation Row (Ghost + Destructive)
            </Typography>
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button variant="ghost">
                  <Button.Label>Keep Request</Button.Label>
                </Button>
              </View>
              <View className="flex-1">
                <Button variant="destructive">
                  <Button.Icon name="XCircle" />
                  <Button.Label>Withdraw</Button.Label>
                </Button>
              </View>
            </View>
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Vertical Action Stack
            </Typography>
            <View className="gap-2">
              <Button variant="primary">
                <Button.Icon name="CalendarCheck" />
                <Button.Label>Submit for Approval</Button.Label>
              </Button>
              <Button variant="ghost">
                <Button.Label>Save as Draft</Button.Label>
              </Button>
            </View>
          </View>

          <View className="gap-1.5">
            <Typography variant="caption-12" color="text-muted">
              Selection Role (tabs)
            </Typography>
            <View className="flex-row gap-2">
              <Button
                variant="secondary"
                accessibilityRole="tab"
                accessibilityState={{ selected: true }}
                className="flex-1"
              >
                <Button.Label>Overview</Button.Label>
              </Button>
              <Button
                variant="ghost"
                accessibilityRole="tab"
                accessibilityState={{ selected: false }}
                className="flex-1"
              >
                <Button.Label>Activity</Button.Label>
              </Button>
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
