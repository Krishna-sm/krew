import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { BRAND } from "../../../../apps/mobile/lib/brand"
import { Button } from "../components/button"
import { Image } from "../components/image"
import { Typography } from "../components/typography"

type MaskShape = "squircle" | "circle" | "square"

const ASSET_CARDS = [
  {
    key: "icon",
    title: "iOS / Expo App Icon",
    source: BRAND.icon,
    size: "1024 × 1024",
    notes:
      "Full-bleed square, no alpha channel, no rounded corners (App Store requirement)",
  },
  {
    key: "splashIcon",
    title: "Splash Icon",
    source: BRAND.splashIcon,
    size: "1024 × 1024",
    notes:
      "Rounded rx 224 icon on transparent, centered in mobile splash screen",
  },
  {
    key: "androidForeground",
    title: "Android Adaptive Foreground",
    source: BRAND.androidForeground,
    size: "512 × 512 (108dp)",
    notes: "Transparent mark centered strictly inside the 66dp safe circle",
  },
  {
    key: "androidBackground",
    title: "Android Adaptive Background",
    source: BRAND.androidBackground,
    size: "512 × 512 (108dp)",
    notes: "Solid #0F5C43 (brand-strong); matches app.json backgroundColor",
  },
  {
    key: "androidMonochrome",
    title: "Android Themed (Monochrome)",
    source: BRAND.androidMonochrome,
    size: "432 × 432",
    notes:
      "Single white silhouette (k + dot) on transparent, tinted by Android 13+ Material You",
  },
  {
    key: "favicon",
    title: "Expo Web Favicon",
    source: BRAND.favicon,
    size: "48 × 48",
    notes: "Exported from krew-icon.svg for Expo web preview",
  },
] as const

function BrandScreen() {
  const [showSafeZone, setShowSafeZone] = React.useState(true)
  const [activeMask, setActiveMask] = React.useState<MaskShape>("squircle")

  const maskRadius =
    activeMask === "circle" ? 9999 : activeMask === "squircle" ? 28 : 0

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 48 }}
    >
      {/* Header */}
      <View className="mb-6">
        <View className="flex-row items-center justify-between">
          <Typography variant="display-28" color="text">
            Brand Foundations
          </Typography>
          <View className="rounded-chip border border-border bg-surface px-2.5 py-1">
            <Typography variant="caption-12-medium" color="brand-text">
              v1.0.0
            </Typography>
          </View>
        </View>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Identity symbolism, master mobile assets, and Android adaptive layer
          geometry
        </Typography>
      </View>

      {/* Core Brand Narrative Card */}
      <View className="mb-6 rounded-card border border-border bg-surface p-4">
        <View className="mb-2 flex-row items-center gap-2">
          <View className="h-3 w-3 rounded-full bg-brand" />
          <Typography variant="subhead-16" color="text">
            The Checked-In Person Dot
          </Typography>
        </View>
        <Typography variant="body-14" color="text-muted">
          The green dot represents an employee who is present and checked in—the
          core daily action in Krew. The letterform "k" originates from Outfit
          SemiBold with a shortened upper arm aligned on the dot's axis so arm +
          dot read as body + head.
        </Typography>
      </View>

      {/* Adaptive Icon Simulation */}
      <View className="mb-6 rounded-card border border-border bg-surface p-4">
        <View className="mb-2 flex-row items-center justify-between">
          <Typography variant="heading-20" color="text">
            Adaptive Icon Layers
          </Typography>
          <Button
            variant={showSafeZone ? "primary" : "secondary"}
            size="sm"
            onPress={() => setShowSafeZone((prev) => !prev)}
          >
            <Button.Label>
              {showSafeZone ? "Safe Zone: ON" : "Safe Zone: OFF"}
            </Button.Label>
          </Button>
        </View>
        <Typography variant="caption-12" color="text-muted" className="mb-4">
          Android 8.0+ adaptive icon compositing: 108dp canvas with background +
          foreground layers masked by the launcher. Mark sits strictly within
          the 66dp safe zone (61.1%).
        </Typography>

        {/* Mask shape selector */}
        <View className="mb-4 flex-row gap-2">
          {(["squircle", "circle", "square"] as const).map((shape) => {
            const isSelected = activeMask === shape
            return (
              <View key={shape} className="flex-1">
                <Button
                  variant={isSelected ? "primary" : "secondary"}
                  size="sm"
                  onPress={() => setActiveMask(shape)}
                >
                  <Button.Label>
                    {shape === "squircle"
                      ? "Squircle"
                      : shape === "circle"
                        ? "Circle"
                        : "Square"}
                  </Button.Label>
                </Button>
              </View>
            )
          })}
        </View>

        {/* Visual Layer Preview */}
        <View className="items-center justify-center py-4">
          <View
            style={{
              width: 160,
              height: 160,
              borderRadius: maskRadius,
              overflow: "hidden",
              position: "relative",
            }}
            className={activeMask === "square" ? "border border-border" : ""}
          >
            {/* Background Layer */}
            <Image
              src={BRAND.androidBackground}
              alt=""
              fill
              fit="cover"
              placeholder={null}
            />
            {/* Foreground Layer */}
            <Image
              src={BRAND.androidForeground}
              alt=""
              fill
              fit="contain"
              placeholder={null}
            />
            {/* 66dp Safe Zone Overlay */}
            {showSafeZone && (
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  width: 160 * (66 / 108),
                  height: 160 * (66 / 108),
                  borderRadius: 9999,
                  borderWidth: 1.5,
                  borderStyle: "dashed",
                  borderColor: "#34C88A",
                  top: (160 * (1 - 66 / 108)) / 2,
                  left: (160 * (1 - 66 / 108)) / 2,
                }}
              />
            )}
          </View>
          {showSafeZone && (
            <Typography
              variant="caption-12"
              color="brand-text"
              className="mt-2 font-mono"
            >
              66dp safe circle (green dashed)
            </Typography>
          )}
        </View>
      </View>

      {/* Approved Surfaces Preview */}
      <View className="mb-6 rounded-card border border-border bg-surface p-4">
        <Typography variant="heading-20" color="text" className="mb-2">
          Approved Surface Contexts
        </Typography>
        <Typography variant="caption-12" color="text-muted" className="mb-4">
          Visual test on light/surface vs brand-strong surfaces per
          docs/design.md §9.4.
        </Typography>

        <View className="gap-3">
          {/* Surface Card */}
          <View className="flex-row items-center justify-between rounded-card border border-border bg-bg p-4">
            <View className="flex-1">
              <Typography variant="body-14-medium" color="text">
                App Surface (color/surface, color/bg)
              </Typography>
              <Typography
                variant="caption-12"
                color="text-muted"
                className="mt-0.5"
              >
                Standard container background with theme-adaptive text
              </Typography>
            </View>
            <View className="h-10 w-10 items-center justify-center rounded-button border border-brand/30 bg-brand-soft">
              <View className="h-4 w-4 rounded-full bg-brand" />
            </View>
          </View>

          {/* Brand Strong Card */}
          <View className="flex-row items-center justify-between rounded-card bg-brand-strong p-4">
            <View className="flex-1">
              <Typography variant="body-14-medium" color="surface">
                Brand Strong (#0F5C43)
              </Typography>
              <Typography
                variant="caption-12"
                color="surface"
                className="mt-0.5 opacity-80"
              >
                Primary icon canvas and hero brand surface
              </Typography>
            </View>
            <View className="h-10 w-10 items-center justify-center rounded-button border border-white/20 bg-white/10">
              <View className="h-4 w-4 rounded-full bg-brand" />
            </View>
          </View>
        </View>
      </View>

      {/* Master Assets Section */}
      <View className="mb-4">
        <Typography variant="heading-20" color="text" className="mb-3">
          Master Native Assets
        </Typography>
        <View className="gap-3">
          {ASSET_CARDS.map((card) => (
            <View
              key={card.key}
              className="flex-row items-center gap-4 rounded-card border border-border bg-surface p-3"
            >
              <View
                className={`h-16 w-16 items-center justify-center rounded-button border border-border p-1 ${
                  card.key === "androidMonochrome" ? "bg-brand-strong" : "bg-bg"
                }`}
              >
                <Image
                  src={card.source}
                  alt={card.title}
                  aspectRatio={1}
                  fit="contain"
                  placeholder={null}
                />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center justify-between">
                  <Typography variant="body-14-medium" color="text">
                    {card.title}
                  </Typography>
                  <Typography
                    variant="caption-12"
                    color="text-muted"
                    className="font-mono"
                  >
                    {card.size}
                  </Typography>
                </View>
                <Typography
                  variant="caption-12"
                  color="text-muted"
                  className="mt-1"
                >
                  {card.notes}
                </Typography>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

const meta: Meta<typeof BrandScreen> = {
  title: "Foundations/Brand",
  component: BrandScreen,
}

export default meta

type Story = StoryObj<typeof BrandScreen>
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
