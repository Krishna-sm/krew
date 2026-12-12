import { LocalsProvider } from "@krew/locals/client"
import {
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_RGB,
  listThemes,
  type RgbColor,
  type ThemePreference,
} from "@krew/ui-shared/themes"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import {
  ThemeSettingsView,
  type ThemeSettingsViewProps,
} from "../components/theme-settings-view"

const registeredThemes = listThemes()

const meta = {
  title: "Features/Settings/ThemeSettingsView",
  component: ThemeSettingsView,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    themes: registeredThemes,
    activeThemeId: "krew-green",
    preference: "system",
    resolvedMode: "light",
    customRgb: DEFAULT_CUSTOM_RGB,
    onSelectTheme: (_themeId: string) => {},
    onApplyCustomTheme: (_rgb: RgbColor) => {},
    onSelectPreference: (_preference: ThemePreference) => {},
  } satisfies ThemeSettingsViewProps,
  decorators: [
    (Story) => (
      <LocalsProvider>
        <div className="min-h-screen bg-bg">
          <Story />
        </div>
      </LocalsProvider>
    ),
  ],
} satisfies Meta<typeof ThemeSettingsView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const DarkMode: Story = {
  args: {
    preference: "dark",
    resolvedMode: "dark",
  },
  globals: {
    theme: "dark",
  },
}

export const IndigoLight: Story = {
  args: {
    activeThemeId: "indigo",
    preference: "light",
    resolvedMode: "light",
  },
  globals: {
    theme: "light",
    themeName: "indigo",
  },
}

export const IndigoDark: Story = {
  args: {
    activeThemeId: "indigo",
    preference: "dark",
    resolvedMode: "dark",
  },
  globals: {
    theme: "dark",
    themeName: "indigo",
  },
}

export const GoibiboLight: Story = {
  args: {
    activeThemeId: "goibibo",
    preference: "light",
    resolvedMode: "light",
  },
  globals: { theme: "light", themeName: "goibibo" },
}

export const AirbnbDark: Story = {
  args: { activeThemeId: "airbnb", preference: "dark", resolvedMode: "dark" },
  globals: { theme: "dark", themeName: "airbnb" },
}

export const OceanLight: Story = {
  args: { activeThemeId: "ocean", preference: "light", resolvedMode: "light" },
  globals: { theme: "light", themeName: "ocean" },
}

export const VioletDark: Story = {
  args: { activeThemeId: "violet", preference: "dark", resolvedMode: "dark" },
  globals: { theme: "dark", themeName: "violet" },
}

export const Interactive: Story = {
  render: (args) => {
    const [activeThemeId, setActiveThemeId] = React.useState(args.activeThemeId)
    const [preference, setPreference] = React.useState(args.preference)
    const [customRgb, setCustomRgb] = React.useState(
      args.customRgb ?? DEFAULT_CUSTOM_RGB
    )
    const resolvedMode = preference === "dark" ? "dark" : "light"

    return (
      <ThemeSettingsView
        {...args}
        activeThemeId={activeThemeId}
        preference={preference}
        resolvedMode={resolvedMode}
        customRgb={customRgb}
        onSelectTheme={(id) => {
          setActiveThemeId(id)
          args.onSelectTheme(id)
        }}
        onApplyCustomTheme={(rgb) => {
          setCustomRgb(rgb)
          setActiveThemeId(CUSTOM_THEME_ID)
          args.onApplyCustomTheme?.(rgb)
        }}
        onSelectPreference={(pref) => {
          setPreference(pref)
          args.onSelectPreference(pref)
        }}
      />
    )
  },
}
