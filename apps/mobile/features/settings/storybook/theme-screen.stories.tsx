import { listThemes, themeFactory } from "@krew/ui-shared/themes"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { ThemeScreen } from "../components/theme-screen"

const previewThemes = [
  ...listThemes(),
  themeFactory.extend({
    id: "preview-indigo",
    label: "Indigo Preview",
    description: "Storybook preview preset for multi-theme verification",
    status: "preview",
    colors: {
      brand: { light: "#4f46e5", dark: "#818cf8" },
      "brand-text": { light: "#4338ca", dark: "#a5b4fc" },
      "brand-strong": { light: "#3730a3", dark: "#6366f1" },
      "brand-soft": { light: "#eef2ff", dark: "#1e1b4b" },
    },
  }),
]

const meta = {
  title: "Features/Settings/ThemeScreen",
  component: ThemeScreen,
  args: {
    themes: previewThemes,
    activeThemeId: "krew-green",
    preference: "system",
    resolvedMode: "light",
    onSelectTheme: createStorybookAction("Theme selected"),
    onSelectPreference: createStorybookAction("Color mode selected"),
    onBack: createStorybookAction("Back tapped"),
  },
} satisfies Meta<typeof ThemeScreen>

export default meta
type Story = StoryObj<typeof meta>

export const LightDefault: Story = {
  args: {
    theme: "light",
    resolvedMode: "light",
    preference: "light",
    activeThemeId: "krew-green",
  } as Story["args"],
}

export const DarkMode: Story = {
  args: {
    theme: "dark",
    resolvedMode: "dark",
    preference: "dark",
    activeThemeId: "krew-green",
  } as Story["args"],
}

export const CustomActiveTheme: Story = {
  args: {
    theme: "light",
    resolvedMode: "light",
    preference: "system",
    activeThemeId: "preview-indigo",
  } as Story["args"],
}

export const Interactive: Story = {
  render: (args) => {
    const [activeThemeId, setActiveThemeId] = React.useState(args.activeThemeId)
    const [preference, setPreference] = React.useState(args.preference)
    const resolvedMode = preference === "dark" ? "dark" : "light"

    return (
      <ThemeScreen
        {...args}
        activeThemeId={activeThemeId}
        preference={preference}
        resolvedMode={resolvedMode}
        onSelectTheme={(id) => {
          setActiveThemeId(id)
          args.onSelectTheme(id)
        }}
        onSelectPreference={(pref) => {
          setPreference(pref)
          args.onSelectPreference(pref)
        }}
      />
    )
  },
}
