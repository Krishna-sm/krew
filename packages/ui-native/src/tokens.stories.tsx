import type { Meta, StoryObj } from "@storybook/react-native"
import { View } from "react-native"

import { Typography } from "./components/typography"

function TokensPreview() {
  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <View className="w-full max-w-sm rounded-card border border-border bg-surface p-6">
        <Typography variant="display-28" color="text">
          Krew Design
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-2">
          Dual-mode design tokens with NativeWind
        </Typography>
        <View className="mt-4 flex-row gap-2">
          <View className="rounded-chip bg-status-approved-bg px-3 py-1">
            <Typography variant="caption-12-medium" color="status-approved">
              Approved
            </Typography>
          </View>
          <View className="rounded-chip bg-status-pending-bg px-3 py-1">
            <Typography variant="caption-12-medium" color="status-pending">
              Pending
            </Typography>
          </View>
        </View>
        <View className="mt-6 rounded-button bg-brand-strong py-3">
          <Typography
            variant="body-14-medium"
            color="surface"
            className="text-center"
          >
            Brand Button
          </Typography>
        </View>
      </View>
    </View>
  )
}

const meta: Meta<typeof TokensPreview> = {
  title: "Tokens/Preview",
  component: TokensPreview,
}

export default meta

type Story = StoryObj<typeof TokensPreview>
export const Default: Story = {}
