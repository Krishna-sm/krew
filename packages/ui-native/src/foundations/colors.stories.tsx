import {
  colorGroups,
  colors,
  getColorGroup,
  type ColorName,
} from "@krew/ui-shared/tokens"
import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"

import { Typography } from "../components/typography"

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
  overlay: "bg-overlay",
  "accent-blue": "bg-accent-blue",
  "accent-blue-text": "bg-accent-blue-text",
  "accent-blue-soft": "bg-accent-blue-soft",
  "accent-orange": "bg-accent-orange",
  "accent-orange-text": "bg-accent-orange-text",
  "accent-orange-soft": "bg-accent-orange-soft",
  "accent-violet": "bg-accent-violet",
  "accent-violet-text": "bg-accent-violet-text",
  "accent-violet-soft": "bg-accent-violet-soft",
  "accent-pink": "bg-accent-pink",
  "accent-pink-text": "bg-accent-pink-text",
  "accent-pink-soft": "bg-accent-pink-soft",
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
        <Typography variant="display-28" color="text">
          Color Foundations
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          NativeWind color tokens with dual-mode theme support
        </Typography>
      </View>

      {groupedTokens.map(({ group, tokens }) => (
        <View key={group} className="mb-6">
          <View className="mb-3 flex-row items-center justify-between border-b border-border pb-1">
            <Typography variant="heading-20" color="text">
              {group}
            </Typography>
            <View className="rounded-chip border border-border bg-surface px-2 py-0.5">
              <Typography variant="caption-12" color="text-muted">
                {tokens.length}
              </Typography>
            </View>
          </View>

          <View className="gap-3">
            {tokens.map((name) => (
              <View
                key={name}
                className="flex-row items-center gap-3 rounded-card border border-border bg-surface p-3"
              >
                <View
                  className={`h-12 w-12 rounded-button border border-border ${COLOR_BG_CLASSES[name]}`}
                />
                <View className="flex-1">
                  <Typography variant="body-14-medium" color="text">
                    {name}
                  </Typography>
                  <Typography
                    variant="caption-12"
                    color="text-muted"
                    className="font-mono"
                  >
                    bg-{name}
                  </Typography>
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

export const IndigoLight: Story = {
  args: {
    theme: "light",
    themeId: "indigo",
  } as Story["args"],
}

export const IndigoDark: Story = {
  args: {
    theme: "dark",
    themeId: "indigo",
  } as Story["args"],
}

export const GoibiboLight: Story = {
  args: { theme: "light", themeId: "goibibo" } as Story["args"],
}

export const GoibiboDark: Story = {
  args: { theme: "dark", themeId: "goibibo" } as Story["args"],
}

export const AirbnbLight: Story = {
  args: { theme: "light", themeId: "airbnb" } as Story["args"],
}

export const AirbnbDark: Story = {
  args: { theme: "dark", themeId: "airbnb" } as Story["args"],
}

export const OceanLight: Story = {
  args: { theme: "light", themeId: "ocean" } as Story["args"],
}

export const OceanDark: Story = {
  args: { theme: "dark", themeId: "ocean" } as Story["args"],
}

export const VioletLight: Story = {
  args: { theme: "light", themeId: "violet" } as Story["args"],
}

export const VioletDark: Story = {
  args: { theme: "dark", themeId: "violet" } as Story["args"],
}
