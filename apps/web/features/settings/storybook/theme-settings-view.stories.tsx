import type {
  CreateCustomThemeInput,
  CustomThemeRecord,
} from "@krew/contracts-theme"
import { LocalsProvider } from "@krew/locals/client"
import {
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_RGB,
  listThemes,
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
    savedCustomThemes: [],
    activeCustomThemeId: null,
    onSelectTheme: (_themeId: string) => {},
    onApplyCustomTheme: (_input: CreateCustomThemeInput) => {},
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
    const [activeCustomThemeId, setActiveCustomThemeId] = React.useState<
      string | null
    >(null)
    const [savedCustomThemes, setSavedCustomThemes] = React.useState<
      CustomThemeRecord[]
    >(args.savedCustomThemes ? [...args.savedCustomThemes] : [])
    const [preference, setPreference] = React.useState(args.preference)
    const [customRgb, setCustomRgb] = React.useState(
      args.customRgb ?? DEFAULT_CUSTOM_RGB
    )
    const resolvedMode = preference === "dark" ? "dark" : "light"

    return (
      <ThemeSettingsView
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
          args.onApplyCustomTheme?.(input)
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

    // Exercise "Create own theme" named custom RGB builder -> saves into Saved Custom Themes
    await userEvent.click(canvas.getByTestId("theme-option-custom"))
    await screen.findByTestId("theme-custom-builder")
    const nameInput = screen.getByTestId("theme-custom-input-name")
    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, "Story Coral")
    await userEvent.click(screen.getByTestId("theme-custom-tone-warm"))
    await userEvent.click(screen.getByTestId("theme-custom-generate"))
    await userEvent.click(screen.getByTestId("theme-switch-confirm"))
    await waitFor(() => {
      expect(screen.queryByTestId("theme-switch-alert")).toBeNull()
    })

    await expect(canvas.getByTestId("theme-saved-custom-section")).toBeVisible()
    const customInputAfterConfirm = canvas
      .getByTestId("theme-option-custom-story-1")
      .querySelector('input[type="radio"]') as HTMLInputElement | null
    await expect(customInputAfterConfirm?.checked).toBe(true)
  },
}
