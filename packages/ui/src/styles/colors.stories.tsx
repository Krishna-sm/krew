import { DEFAULT_THEME_ID, getTheme } from "@krew/ui-shared/themes"
import {
  colorGroups,
  type ColorName,
  colors,
  getColorGroup,
} from "@krew/ui-shared/tokens"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { Typography } from "../components/typography"

function ColorsGallery({ themeId = DEFAULT_THEME_ID }: { themeId?: string }) {
  const activeTheme = getTheme(themeId)
  const groupedTokens = colorGroups.map((group) => {
    const tokens = (Object.keys(activeTheme.colors) as ColorName[]).filter(
      (name) => getColorGroup(name) === group
    )
    return { group, tokens }
  })

  return (
    <div className="min-h-full space-y-10 bg-bg p-6 text-text">
      <div>
        <Typography variant="display-28" color="text">
          Color Foundations — {activeTheme.label}
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-2">
          All {Object.keys(colors).length} design tokens defined in{" "}
          <code className="rounded border border-border bg-surface px-1.5 py-0.5 text-xs">
            packages/ui-shared/src/themes/
          </code>
          . Swatches resolve dynamically via CSS custom properties.
        </Typography>
      </div>

      {groupedTokens.map(({ group, tokens }) => (
        <section key={group} className="space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-2">
            <Typography variant="heading-20" color="text">
              {group}
            </Typography>
            <span className="rounded-chip border border-border bg-surface px-2 py-0.5 text-caption-12 text-text-muted">
              {tokens.length} {tokens.length === 1 ? "token" : "tokens"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tokens.map((name) => {
              const value = activeTheme.colors[name]
              return (
                <div
                  key={name}
                  data-testid="color-swatch"
                  data-token={name}
                  className="flex items-center gap-4 rounded-card border border-border bg-surface p-3"
                >
                  <div
                    className="h-14 w-14 shrink-0 rounded-button border border-border"
                    style={{ backgroundColor: `var(--${name})` }}
                    title={`var(--${name})`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-body-14 font-semibold text-text">
                      {name}
                    </div>
                    <div className="mt-1 font-mono text-caption-12 text-text-muted">
                      L: {value.light}
                    </div>
                    <div className="font-mono text-caption-12 text-text-muted">
                      D: {value.dark}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

const meta: Meta<typeof ColorsGallery> = {
  title: "Foundations/Colors",
  component: ColorsGallery,
  parameters: {
    layout: "fullscreen",
  },
}

export default meta

type Story = StoryObj<typeof ColorsGallery>

export const Palette: Story = {
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const IndigoLight: Story = {
  args: {
    themeId: "indigo",
  },
  globals: {
    theme: "light",
    themeName: "indigo",
  },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const IndigoDark: Story = {
  args: {
    themeId: "indigo",
  },
  globals: {
    theme: "dark",
    themeName: "indigo",
  },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const GoibiboLight: Story = {
  args: { themeId: "goibibo" },
  globals: { theme: "light", themeName: "goibibo" },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const GoibiboDark: Story = {
  args: { themeId: "goibibo" },
  globals: { theme: "dark", themeName: "goibibo" },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const AirbnbLight: Story = {
  args: { themeId: "airbnb" },
  globals: { theme: "light", themeName: "airbnb" },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const AirbnbDark: Story = {
  args: { themeId: "airbnb" },
  globals: { theme: "dark", themeName: "airbnb" },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const OceanLight: Story = {
  args: { themeId: "ocean" },
  globals: { theme: "light", themeName: "ocean" },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const OceanDark: Story = {
  args: { themeId: "ocean" },
  globals: { theme: "dark", themeName: "ocean" },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const VioletLight: Story = {
  args: { themeId: "violet" },
  globals: { theme: "light", themeName: "violet" },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}

export const VioletDark: Story = {
  args: { themeId: "violet" },
  globals: { theme: "dark", themeName: "violet" },
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll(
      '[data-testid="color-swatch"]'
    )
    expect(swatches.length).toBe(Object.keys(colors).length)
  },
}
