import { listThemes } from "@krew/ui-shared/themes"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { ThemeScreen } from "../components/theme-screen"

const registeredThemes = listThemes()

const meta = {
  title: "Features/Settings/ThemeScreen",
  component: ThemeScreen,
  args: {
    themes: registeredThemes,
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
    themeId: "krew-green",
    resolvedMode: "light",
    preference: "light",
    activeThemeId: "krew-green",
  } as Story["args"],
}

export const DarkMode: Story = {
  args: {
    theme: "dark",
    themeId: "krew-green",
    resolvedMode: "dark",
    preference: "dark",
    activeThemeId: "krew-green",
  } as Story["args"],
}

export const IndigoLight: Story = {
  args: {
    theme: "light",
    themeId: "indigo",
    resolvedMode: "light",
    preference: "light",
    activeThemeId: "indigo",
  } as Story["args"],
}

export const IndigoDark: Story = {
  args: {
    theme: "dark",
    themeId: "indigo",
    resolvedMode: "dark",
    preference: "dark",
    activeThemeId: "indigo",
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
