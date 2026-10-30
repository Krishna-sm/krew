import { typography } from "@krew/ui-shared/tokens"
import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"
import { Typography, type TypographyVariant } from "../components/typography"

const VARIANT_NAMES = Object.keys(typography) as TypographyVariant[]

function TypographyScreen() {
  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Typography
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          7 design tokens with pre-converted letter spacing and Outfit font
          family
        </Typography>
      </View>

      <View className="mb-6">
        <View className="mb-3 flex-row items-center justify-between border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Type Scale
          </Typography>
          <View className="rounded-chip border border-border bg-surface px-2 py-0.5">
            <Typography variant="caption-12" color="text-muted">
              {VARIANT_NAMES.length} variants
            </Typography>
          </View>
        </View>

        <View className="gap-4">
          {VARIANT_NAMES.map((name) => {
            const spec = typography[name]
            return (
              <View
                key={name}
                className="rounded-card border border-border bg-surface p-4"
              >
                <View className="mb-2 flex-row flex-wrap items-center justify-between gap-1 border-b border-border pb-2">
                  <Typography variant="body-14-medium" color="brand-text">
                    {name}
                  </Typography>
                  <Typography variant="caption-12" color="text-muted">
                    {spec.fontSize}px / {spec.lineHeight}px •{" "}
                    {spec.nativeFontFamily}
                  </Typography>
                </View>
                <Typography variant={name} color="text">
                  Sphinx of black quartz, judge my vow
                </Typography>
              </View>
            )
          })}
        </View>
      </View>

      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1">
          <Typography variant="heading-20" color="text">
            Token Colors
          </Typography>
        </View>

        <View className="gap-3">
          <View className="rounded-card border border-border bg-surface p-3">
            <Typography variant="body-14-medium" color="text">
              Primary Text (color="text")
            </Typography>
          </View>
          <View className="rounded-card border border-border bg-surface p-3">
            <Typography variant="body-14-medium" color="text-muted">
              Muted Text (color="text-muted")
            </Typography>
          </View>
          <View className="rounded-card border border-border bg-surface p-3">
            <Typography variant="body-14-medium" color="brand-text">
              Brand Text (color="brand-text")
            </Typography>
          </View>
          <View className="rounded-card border border-border bg-surface p-3">
            <Typography variant="body-14-medium" color="status-approved">
              Status Approved (color="status-approved")
            </Typography>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

const meta: Meta<typeof TypographyScreen> = {
  title: "Foundations/Typography",
  component: TypographyScreen,
}

export default meta

type Story = StoryObj<typeof TypographyScreen>
export const Default: Story = {}
