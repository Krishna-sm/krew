import {
  colorGroups,
  colors,
  getColorGroup,
  type ColorName,
} from "@krew/tokens"
import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, Text, View } from "react-native"

const COLOR_BG_CLASSES: Record<ColorName, string> = {
  brand: "bg-brand",
  "brand-text": "bg-brand-text",
  "brand-strong": "bg-brand-strong",
  "brand-soft": "bg-brand-soft",
  bg: "bg-bg",
  surface: "bg-surface",
  text: "bg-text",
  "text-muted": "bg-text-muted",
  border: "bg-border",
  "module-attendance": "bg-module-attendance",
  "module-attendance-soft": "bg-module-attendance-soft",
  "module-leave": "bg-module-leave",
  "module-leave-soft": "bg-module-leave-soft",
  "module-feedback": "bg-module-feedback",
  "module-feedback-soft": "bg-module-feedback-soft",
  "module-kudos": "bg-module-kudos",
  "module-kudos-soft": "bg-module-kudos-soft",
  "status-approved": "bg-status-approved",
  "status-approved-bg": "bg-status-approved-bg",
  "status-pending": "bg-status-pending",
  "status-pending-bg": "bg-status-pending-bg",
  "status-rejected": "bg-status-rejected",
  "status-rejected-bg": "bg-status-rejected-bg",
  "status-upcoming": "bg-status-upcoming",
  "status-upcoming-bg": "bg-status-upcoming-bg",
  "status-half-day": "bg-status-half-day",
  "status-half-day-bg": "bg-status-half-day-bg",
  "status-late": "bg-status-late",
  "status-late-bg": "bg-status-late-bg",
  "status-absent": "bg-status-absent",
  "status-absent-bg": "bg-status-absent-bg",
  "status-holiday": "bg-status-holiday",
  "status-holiday-bg": "bg-status-holiday-bg",
}

function ColorsScreen() {
  const groupedTokens = colorGroups.map((group) => {
    const tokens = (Object.keys(colors) as ColorName[]).filter(
      (name) => getColorGroup(name) === group
    )
    return { group, tokens }
  })

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View className="mb-6">
        <Text className="font-semibold text-display-28 text-text">
          Color Foundations
        </Text>
        <Text className="mt-1 font-regular text-body-14 text-text-muted">
          NativeWind color tokens with dual-mode theme support
        </Text>
      </View>

      {groupedTokens.map(({ group, tokens }) => (
        <View key={group} className="mb-6">
          <View className="mb-3 flex-row items-center justify-between border-b border-border pb-1">
            <Text className="font-semibold text-heading-20 text-text">
              {group}
            </Text>
            <View className="rounded-chip border border-border bg-surface px-2 py-0.5">
              <Text className="font-medium text-caption-12 text-text-muted">
                {tokens.length}
              </Text>
            </View>
          </View>

          <View className="gap-3">
            {tokens.map((name) => (
              <View
                key={name}
                className="flex-row items-center gap-3 rounded-card border border-border bg-surface p-3"
              >
                <View
                  className={`h-12 w-12 rounded-button border border-border ${COLOR_BG_CLASSES[name] ?? ""}`}
                />
                <View className="flex-1">
                  <Text className="font-medium text-body-14 text-text">
                    {name}
                  </Text>
                  <Text className="font-mono text-caption-12 text-text-muted">
                    bg-{name}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  )
}

const meta: Meta<typeof ColorsScreen> = {
  title: "Foundations/Colors",
  component: ColorsScreen,
}

export default meta

type Story = StoryObj<typeof ColorsScreen>
export const Default: Story = {}
