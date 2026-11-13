import { ICON_SIZES, type IconColor } from "@krew/ui-shared/icon"
import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"

import { Icon, ICON_REGISTRY, type IconName } from "../components/icon"
import { Typography } from "../components/typography"

const ICON_NAMES = Object.keys(ICON_REGISTRY) as IconName[]

function IconsScreen() {
  const sampleColors: Array<{
    label: string
    color: IconColor
    icon: IconName
  }> = [
    { label: "Brand", color: "brand-text", icon: "House" },
    { label: "Attendance", color: "accent-blue", icon: "CalendarCheck" },
    { label: "Leave", color: "accent-orange", icon: "Umbrella" },
    { label: "Feedback", color: "accent-violet", icon: "ChatTeardrop" },
    { label: "Kudos", color: "accent-pink", icon: "Heart" },
    { label: "Approved", color: "status-approved", icon: "Check" },
    { label: "Pending", color: "status-pending", icon: "Clock" },
    { label: "Rejected", color: "status-rejected", icon: "X" },
  ]

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Iconography
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Unified Lucide icon registry across web and mobile with glyph, action,
          and description metadata.
        </Typography>
      </View>

      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Standard Sizes
          </Typography>
        </View>

        <View className="gap-3">
          {(["sm", "md", "lg"] as const).map((size) => (
            <View
              key={size}
              className="flex-row items-center gap-3 rounded-card border border-border bg-surface p-3"
            >
              <View className="h-10 w-10 items-center justify-center rounded-button border border-border bg-bg">
                <Icon name="House" size={size} color="brand-text" />
              </View>
              <View className="flex-1">
                <Typography variant="body-14-medium" color="text">
                  size="{size}" ({ICON_SIZES[size]}px)
                </Typography>
                <Typography variant="caption-12" color="text-muted">
                  {size === "sm" && "Inline body copy, chips, compact tags"}
                  {size === "md" && "Default for card headers and list rows"}
                  {size === "lg" && "Floating pill bottom nav, primary actions"}
                </Typography>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Tokenized Colors
          </Typography>
        </View>

        <View className="gap-2.5">
          {sampleColors.map(({ label, color, icon }) => (
            <View
              key={label}
              className="flex-row items-center gap-3 rounded-card border border-border bg-surface p-3"
            >
              <View className="h-10 w-10 items-center justify-center rounded-button border border-border bg-bg">
                <Icon name={icon} size="md" color={color} />
              </View>
              <View className="flex-1">
                <Typography variant="body-14-medium" color="text">
                  {label}
                </Typography>
                <Typography
                  variant="caption-12"
                  color="text-muted"
                  className="font-mono"
                >
                  color="{color}"
                </Typography>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className="mb-6">
        <View className="mb-3 flex-row items-center justify-between border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Icon Registry
          </Typography>
          <View className="rounded-chip border border-border bg-surface px-2 py-0.5">
            <Typography variant="caption-12" color="text-muted">
              {ICON_NAMES.length} icons
            </Typography>
          </View>
        </View>

        <View className="gap-3">
          {ICON_NAMES.map((name) => {
            const meta = ICON_REGISTRY[name]
            return (
              <View
                key={name}
                className="flex-row gap-3 rounded-card border border-border bg-surface p-3.5"
              >
                <View className="h-11 w-11 items-center justify-center rounded-button border border-border bg-bg">
                  <Icon name={name} size="md" color="text" />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center justify-between gap-1">
                    <Typography
                      variant="body-14-medium"
                      color="brand-text"
                      className="font-mono"
                    >
                      {name}
                    </Typography>
                    <View className="rounded border border-border bg-bg px-1.5 py-0.5">
                      <Typography
                        variant="caption-12"
                        color="text-muted"
                        className="font-mono text-[11px]"
                      >
                        {meta.glyph}
                      </Typography>
                    </View>
                  </View>
                  <Typography
                    variant="caption-12"
                    color="text"
                    className="mt-1 font-medium"
                  >
                    {meta.action}
                  </Typography>
                  <Typography
                    variant="caption-12"
                    color="text-muted"
                    className="mt-0.5"
                  >
                    {meta.description}
                  </Typography>
                </View>
              </View>
            )
          })}
        </View>
      </View>
    </ScrollView>
  )
}

const meta: Meta<typeof IconsScreen> = {
  title: "Foundations/Iconography",
  component: IconsScreen,
}

export default meta

type Story = StoryObj<typeof IconsScreen>
export const Default: Story = {}
