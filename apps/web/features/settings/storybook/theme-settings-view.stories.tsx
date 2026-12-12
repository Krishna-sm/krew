import { LocalsProvider } from "@krew/locals/client"
import {
  listThemes,
  themeFactory,
  type ThemePreference,
} from "@krew/ui-shared/themes"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import {
  ThemeSettingsView,
  type ThemeSettingsViewProps,
} from "../components/theme-settings-view"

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
  title: "Features/Settings/ThemeSettingsView",
  component: ThemeSettingsView,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    themes: previewThemes,
    activeThemeId: "krew-green",
    preference: "system",
    resolvedMode: "light",
    onSelectTheme: (_themeId: string) => {},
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

export const CustomActiveTheme: Story = {
  args: {
    activeThemeId: "preview-indigo",
    preference: "light",
    resolvedMode: "light",
  },
}

export const Interactive: Story = {
  render: (args) => {
    const [activeThemeId, setActiveThemeId] = React.useState(args.activeThemeId)
    const [preference, setPreference] = React.useState(args.preference)
    const resolvedMode = preference === "dark" ? "dark" : "light"

    return (
      <ThemeSettingsView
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
