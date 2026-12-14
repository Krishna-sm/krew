import type { CustomThemeRecord } from "@krew/contracts-theme"
import {
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_RGB,
  listThemes,
} from "@krew/ui-shared/themes"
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

export const GoibiboLight: Story = {
  args: {
    theme: "light",
    themeId: "goibibo",
    resolvedMode: "light",
    preference: "light",
    activeThemeId: "goibibo",
  } as Story["args"],
}

export const AirbnbDark: Story = {
  args: {
    theme: "dark",
    themeId: "airbnb",
    resolvedMode: "dark",
    preference: "dark",
    activeThemeId: "airbnb",
  } as Story["args"],
}

export const OceanLight: Story = {
  args: {
    theme: "light",
    themeId: "ocean",
    resolvedMode: "light",
    preference: "light",
    activeThemeId: "ocean",
  } as Story["args"],
}

export const VioletDark: Story = {
  args: {
    theme: "dark",
    themeId: "violet",
    resolvedMode: "dark",
    preference: "dark",
    activeThemeId: "violet",
  } as Story["args"],
}

export const Interactive: Story = {
  render: (args) => {
    const [activeThemeId, setActiveThemeId] = React.useState(args.activeThemeId)
    const [activeCustomThemeId, setActiveCustomThemeId] = React.useState<
      string | null
    >(null)
    const [savedCustomThemes, setSavedCustomThemes] = React.useState<
      CustomThemeRecord[]
    >([])
    const [preference, setPreference] = React.useState(args.preference)
    const [customRgb, setCustomRgb] = React.useState(DEFAULT_CUSTOM_RGB)
    const resolvedMode = preference === "dark" ? "dark" : "light"

    return (
      <ThemeScreen
        {...args}
        activeThemeId={activeThemeId}
        activeCustomThemeId={activeCustomThemeId}
        savedCustomThemes={savedCustomThemes}
        preference={preference}
        resolvedMode={resolvedMode}
        customRgb={customRgb}
        onSelectTheme={(id) => {
          setActiveThemeId(id)
          setActiveCustomThemeId(null)
          args.onSelectTheme(id)
        }}
        onSelectSavedCustomTheme={(customId) => {
          const match = savedCustomThemes.find((item) => item.id === customId)
          if (match) {
            setCustomRgb({ r: match.r, g: match.g, b: match.b })
            setActiveCustomThemeId(match.id)
            setActiveThemeId(CUSTOM_THEME_ID)
          }
        }}
        onApplyCustomTheme={(input) => {
          const newId = `story-${savedCustomThemes.length + 1}`
          const now = new Date().toISOString()
          setSavedCustomThemes((prev) => [
            ...prev,
            { ...input, id: newId, createdAt: now, updatedAt: now },
          ])
          setCustomRgb({ r: input.r, g: input.g, b: input.b })
          setActiveCustomThemeId(newId)
          setActiveThemeId(CUSTOM_THEME_ID)
        }}
        onDeleteCustomTheme={(customId) => {
          setSavedCustomThemes((prev) =>
            prev.filter((item) => item.id !== customId)
          )
          if (activeCustomThemeId === customId) {
            setActiveCustomThemeId(null)
            setActiveThemeId("krew-green")
          }
        }}
        onSelectPreference={(pref) => {
          setPreference(pref)
          args.onSelectPreference(pref)
        }}
      />
    )
  },
}
