export type TabsVariant = "section" | "line" | "switcher" | "pills"
export type TabsOrientation = "horizontal" | "vertical"

export const TABS_VARIANTS: readonly TabsVariant[] = [
  "section",
  "line",
  "switcher",
  "pills",
] as const
