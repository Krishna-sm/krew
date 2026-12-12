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
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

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

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    await expect(canvas.getByTestId("theme-mode-light")).toBeVisible()
    await expect(canvas.getByTestId("theme-mode-dark")).toBeVisible()
    await expect(canvas.getByTestId("theme-mode-system")).toBeVisible()

    for (const theme of registeredThemes) {
      await expect(canvas.getByTestId(`theme-option-${theme.id}`)).toBeVisible()
    }
    await expect(canvas.getByTestId("theme-option-custom")).toBeVisible()

    const defaultInput = canvas
      .getByTestId("theme-option-krew-green")
      .querySelector('input[type="radio"]') as HTMLInputElement | null
    await expect(defaultInput?.checked).toBe(true)
  },
}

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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const goibiboInput = canvas
      .getByTestId("theme-option-goibibo")
      .querySelector('input[type="radio"]') as HTMLInputElement | null
    await expect(goibiboInput?.checked).toBe(true)
  },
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    await userEvent.click(canvas.getByTestId("theme-mode-dark"))
    await expect(canvas.getByTestId("theme-mode-dark")).toHaveAttribute(
      "aria-checked",
      "true"
    )

    // Open Indigo preview modal, exercise tabs/mode, then Cancel -> preserves krew-green
    await userEvent.click(canvas.getByTestId("theme-option-indigo"))
    const modal = await screen.findByTestId("theme-switch-alert")
    await expect(modal).toBeVisible()

    await userEvent.click(screen.getByTestId("theme-preview-tab-leaves"))
    await expect(
      screen.getByTestId("theme-preview-tab-leaves")
    ).toHaveAttribute("aria-selected", "true")

    await userEvent.click(screen.getByTestId("theme-preview-mode-light"))
    await userEvent.click(screen.getByTestId("theme-switch-cancel"))
    await waitFor(() => {
      expect(screen.queryByTestId("theme-switch-alert")).toBeNull()
    })

    const defaultInputAfterCancel = canvas
      .getByTestId("theme-option-krew-green")
      .querySelector('input[type="radio"]') as HTMLInputElement | null
    await expect(defaultInputAfterCancel?.checked).toBe(true)

    // Reopen Indigo and Confirm switch
    await userEvent.click(canvas.getByTestId("theme-option-indigo"))
    await screen.findByTestId("theme-switch-alert")
    await userEvent.click(screen.getByTestId("theme-switch-confirm"))
    await waitFor(() => {
      expect(screen.queryByTestId("theme-switch-alert")).toBeNull()
    })

    const indigoInputAfterConfirm = canvas
      .getByTestId("theme-option-indigo")
      .querySelector('input[type="radio"]') as HTMLInputElement | null
    await expect(indigoInputAfterConfirm?.checked).toBe(true)

    // Exercise "Create own theme" custom RGB builder & switch
    await userEvent.click(canvas.getByTestId("theme-option-custom"))
    await screen.findByTestId("theme-custom-builder")
    await userEvent.click(screen.getByTestId("theme-custom-tone-warm"))
    await userEvent.click(screen.getByTestId("theme-custom-generate"))
    await userEvent.click(screen.getByTestId("theme-switch-confirm"))
    await waitFor(() => {
      expect(screen.queryByTestId("theme-switch-alert")).toBeNull()
    })

    const customInputAfterConfirm = canvas
      .getByTestId("theme-option-custom")
      .querySelector('input[type="radio"]') as HTMLInputElement | null
    await expect(customInputAfterConfirm?.checked).toBe(true)
  },
}
