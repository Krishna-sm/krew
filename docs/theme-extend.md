# Theme System & Extension Spec (`@krew/ui-shared`)

> **Tracking:** Epic [#300](https://github.com/Krishna-sm/krew/issues/300) · Mapper [#307](https://github.com/Krishna-sm/krew/issues/307) (`#301`–`#306`)  
> **Related Docs:** [design.md](./design.md) · [components.md](./components.md) · [glossary.md](./glossary.md)

---

## 1. Overview & Design Goal

Currently, Krew renders a single static green theme defined in [`packages/ui-shared/src/tokens/tokens.ts`](../packages/ui-shared/src/tokens/tokens.ts) with `light` and `dark` modes. To let users personalize the app across multiple themes—each supporting both **Light** and **Dark** modes—without duplicating components or styles:

- We centralize theme definitions inside the existing **`@krew/ui-shared`** workspace package (`packages/ui-shared/src/themes/` + `src/tokens/`).
- Every theme implements one strict **Theme Contract** matching the semantic `ColorName` surface (`brand*`, `bg`, `surface`, `text`, `text-muted`, `border`, `overlay`, `accent-*`, `status-*`, `krewMark`).
- A **Theme Factory** uses the current Krew Green palette as the default base theme and lets new themes (`indigo`, `goibibo`, `airbnb`, or future presets) extend it by overriding only the tokens that differ.
- A **Centralized Theme Registry** feeds token generation (`generate.ts`), automated WCAG 2.1 AA contrast verification (`contrast.test.ts`), Storybook, Web (`apps/web`), and Mobile (`apps/mobile`).
- **Only token values change — all UI components, layouts, typography, and spacing stay identical.**

---

## 2. Package Layout (`packages/ui-shared`)

```text
packages/ui-shared/src/
├── tokens/
│   ├── index.ts              # Backward-compatible default theme exports
│   ├── tokens.ts             # Base Krew Green palette, krewMark, radius, springs, fonts, typography
│   ├── contrast.ts           # WCAG 2.1 relative-luminance & contrastRatio helpers
│   ├── contrast.test.ts      # Parameterized WCAG AA test suite across ALL registered themes
│   ├── generate.ts           # Generates Web CSS ([data-theme]) + Native RGB channels + preset
│   └── generate.test.ts      # Verifies generated token files match registry
└── themes/                   # @krew/ui-shared/themes subpath
    ├── index.ts              # Public API: contract, factory, registry, presets
    ├── contract.ts           # ThemeContract, ThemeColors, ThemeOverrides, ThemeId, ThemeMode
    ├── factory.ts            # createDefaultTheme, extendTheme, createThemeFactory
    ├── registry.ts           # THEME_REGISTRY, getTheme, listThemes, resolveThemeColors
    └── presets/
        ├── krew-green.ts     # Default base theme (current green tokens)
        ├── indigo.ts         # Extends krew-green
        ├── goibibo.ts        # Extends krew-green
        └── airbnb.ts         # Extends krew-green
```

---

## 3. Contract, Factory & Registry

### 3.1 Theme Contract

Every registered theme strictly satisfies `ThemeContract` using `ColorName` from [`tokens.ts`](../packages/ui-shared/src/tokens/tokens.ts):

```ts
export type ThemeMode = "light" | "dark"
export type ThemePreference = "system" | ThemeMode
export type ThemeStatus = "stable" | "preview"
export type ThemeColors = Record<
  ColorName,
  { readonly light: string; readonly dark: string }
>

export interface ThemeContract {
  readonly id: string
  readonly label: string
  readonly description: string
  readonly extends?: string
  readonly status: ThemeStatus
  readonly colors: ThemeColors
  readonly krewMark: {
    readonly background: string
    readonly letter: string
    readonly dot: string
  }
}

export interface ThemeOverrides {
  id: string
  label: string
  description: string
  status?: ThemeStatus
  colors?: Partial<Record<ColorName, Partial<{ light: string; dark: string }>>>
  krewMark?: Partial<ThemeContract["krewMark"]>
}
```

### 3.2 Defining the Default Base Theme

```ts
import { colors, krewMark } from "../../tokens/tokens"
import { createDefaultTheme, createThemeFactory } from "../factory"

export const krewGreenTheme = createDefaultTheme({
  id: "krew-green",
  label: "Krew Green",
  description: "Default calm green workspace theme",
  status: "stable",
  colors,
  krewMark,
})

// Factory bound to the default theme — all presets extend from here
export const themeFactory = createThemeFactory(krewGreenTheme)
```

### 3.3 Extending a Theme (`themeFactory.extend` & `extendTheme`)

New presets only specify the tokens they want to override; untouched `status-*`, `accent-*`, or neutral tokens inherit automatically from the base theme:

```ts
import { themeFactory } from "./krew-green"

export const indigoTheme = themeFactory.extend({
  id: "indigo",
  label: "Indigo",
  description: "Crisp enterprise indigo with cool slate surfaces",
  status: "preview",
  colors: {
    brand: { light: "#4f46e5", dark: "#818cf8" },
    "brand-text": { light: "#4338ca", dark: "#818cf8" },
    "brand-strong": { light: "#3730a3", dark: "#6366f1" },
    "brand-soft": { light: "#eef2ff", dark: "#1e1b4b" },
    bg: { light: "#f8fafc", dark: "#0b1020" },
    surface: { light: "#ffffff", dark: "#131a2e" },
    border: { light: "#e2e8f0", dark: "#242e4c" },
  },
})
```

You can also chain `extendTheme` from any existing theme (for example, tweaking only dark mode on `indigoTheme`):

```ts
import { extendTheme } from "../factory"
import { indigoTheme } from "./indigo"

export const midnightIndigoTheme = extendTheme(indigoTheme, {
  id: "midnight-indigo",
  label: "Midnight Indigo",
  description: "Indigo preset with deeper dark canvas",
  colors: {
    bg: { dark: "#05070e" },
    surface: { dark: "#0d1222" },
  },
})
```

### 3.4 Centralized Registry

```ts
import { airbnbTheme } from "./presets/airbnb"
import { goibiboTheme } from "./presets/goibibo"
import { indigoTheme } from "./presets/indigo"
import { krewGreenTheme } from "./presets/krew-green"

export const THEME_REGISTRY = createThemeRegistry([
  krewGreenTheme,
  indigoTheme,
  goibiboTheme,
  airbnbTheme,
])
```

Adding a theme to `THEME_REGISTRY` wires it into:

1. `bun run --cwd packages/ui-shared generate:tokens` (Web CSS `[data-theme]` + Native RGB channels)
2. `contrast.test.ts` (WCAG 2.1 AA checks across every theme in both `light` and `dark`)
3. Storybook toolbar theme switcher
4. Web & Mobile Appearance screens

---

## 4. Built-In Theme Catalog (Light + Dark)

| Theme ID              | Character                | Primary Brand Direction (Light / Dark)                | Canvas & Surface Direction                       |
| :-------------------- | :----------------------- | :---------------------------------------------------- | :----------------------------------------------- |
| `krew-green` _(base)_ | Calm Krew default        | `#1e9e6a` / `#34c88a`                                 | `#f6f8f7` / `#0e1211`                            |
| `indigo`              | Enterprise SaaS indigo   | Indigo (`brand*`)                                     | Cool slate light & deep indigo-slate dark        |
| `goibibo`             | Energetic travel palette | Vibrant orange + cobalt accents                       | Clean warm-white light & deep navy-charcoal dark |
| `airbnb`              | Warm coral / rausch      | Coral/Rausch (AA-tuned `brand-text` / `brand-strong`) | Warm alabaster light & warm charcoal dark        |

Every preset is verified by [`contrast.test.ts`](../packages/ui-shared/src/tokens/contrast.test.ts) (`>= 4.5:1` for text pairs, `>= 3.0:1` for non-text UI, and inverse toast contrast in both modes).

---

## 5. Cross-Platform Runtime Architecture

1. **Web (`packages/ui` + `apps/web`):**
   - `generate.ts` keeps `:root`, `.dark`, `.inverse`, `.dark .inverse` mapped to `krew-green`, and emits `[data-theme="<id>"]` + `[data-theme="<id>"].dark` blocks into [`packages/ui/src/styles/tokens.css`](../packages/ui/src/styles/tokens.css).
   - [`apps/web/lib/theme.tsx`](../apps/web/lib/theme.tsx) (`ThemeProvider`, `ThemeScript`, `useTheme`) persists `krew-theme` (`light | dark | system`) and `krew-theme-name` (`ThemeId`) in `localStorage` and applies `.dark` + `data-theme` synchronously before first paint (zero FOUC).
2. **Mobile (`packages/ui-native` + `apps/mobile`):**
   - Tailwind classes (`bg-bg`, `text-brand-text`, etc.) read runtime RGB channels injected via NativeWind `vars(...)` on the root `<View>` in [`apps/mobile/app/_layout.tsx`](../apps/mobile/app/_layout.tsx).
   - Direct JS `colors` consumers in `@krew/ui-native` (`icon.tsx`, `button.tsx`, `switch.tsx`, `input.tsx`, `skeleton.tsx`, `bottom-sheet.tsx`, `internal/toast.ts`, `internal/illustration.ts`, `illustration/*`) plus [`navigation-theme.ts`](../apps/mobile/features/theme/navigation-theme.ts) and [`theme-system-ui.tsx`](../apps/mobile/features/theme/components/theme-system-ui.tsx) read resolved colors via `useThemeColors()` (defaulting safely to `krew-green` outside a provider).
3. **Storybook (`apps/storybook`):**
   - [`apps/storybook/.storybook/preview.tsx`](../apps/storybook/.storybook/preview.tsx) adds a global `themeName` toolbar selector alongside the Light/Dark toggle so every story can be tested across all themes.

---

## 6. Appearance Screen & User Flows

### 6.1 Mobile Flow (`apps/mobile`)

```mermaid
flowchart TD
  S["SettingsScreen (/settings)"] -->|"Tap Appearance / Theme row"| T["ThemeScreen (/settings/theme)"]
  S -->|"Quick Dark Mode Switch"| M["setThemePreference('light' | 'dark')"]
  T --> P["Live Preview Card (Button, Badge, Switch, Text)"]
  T --> Mode["Mode Selector: System | Light | Dark"]
  T --> Palette["Theme Palette List: Krew Green, Indigo, Goibibo, Airbnb"]
  Mode -->|"Save krew.theme-preference"| Apply["ThemeRuntimeProvider updates vars() + useThemeColors()"]
  Palette -->|"Save krew.theme-name"| Apply
  Apply --> Nav["NavigationThemeProvider + ThemeSystemUI update chrome"]
  Apply -.->|"Instant live update"| P
```

### 6.2 Desktop Web Flow (`apps/web`)

```mermaid
flowchart TD
  Top["Topbar Avatar Popover (AppShell)"] -->|"Quick Dark Mode Switch"| ModeToggle["setTheme('light' | 'dark')"]
  Top -->|"Click Settings / Appearance"| Page["Theme Settings Page (/settings/theme)"]
  Side["Sidebar Navigation (Settings -> Theme)"] -->|"Click Theme"| Page
  Page --> ModeCards["Mode Cards: System | Light | Dark"]
  Page --> Grid["Theme Palette Grid (2x2): Krew Green, Indigo, Goibibo, Airbnb"]
  Page --> Live["Live Interactive Preview Panel"]
  ModeCards -->|"Update .dark + krew-theme"| Dom["ThemeProvider updates html[data-theme] + .dark"]
  Grid -->|"Update data-theme + krew-theme-name"| Dom
  Dom -.->|"Instant CSS variable swap"| Live
```

---

## 7. Stacked Delivery & Verification Gate (`gh stack` — #307)

| Slice | Issue                                                 | Branch                           | Focus                                                                                                        |
| :---- | :---------------------------------------------------- | :------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| 1/6   | [#301](https://github.com/Krishna-sm/krew/issues/301) | `feat/theme-1-contract-factory`  | `@krew/ui-shared` Contract, Factory, Registry & `krew-green` baseline + tests                                |
| 2/6   | [#302](https://github.com/Krishna-sm/krew/issues/302) | `feat/theme-2-mobile-runtime-ui` | `@krew/ui-native` `useThemeColors()`, Mobile `vars()`, `/settings/theme` + stories & tests                   |
| 3/6   | [#303](https://github.com/Krishna-sm/krew/issues/303) | `feat/theme-3-web-storybook-ui`  | Web FOUC-free `ThemeProvider`, `/settings/theme`, Storybook toolbar + stories & tests                        |
| 4/6   | [#304](https://github.com/Krishna-sm/krew/issues/304) | `feat/theme-4-indigo`            | Add & verify `indigo` (Light + Dark) across Storybook, Web, and Mobile                                       |
| 5/6   | [#305](https://github.com/Krishna-sm/krew/issues/305) | `feat/theme-5-goibibo-airbnb`    | Add & verify `goibibo` & `airbnb` (Light + Dark) one by one                                                  |
| 6/6   | [#306](https://github.com/Krishna-sm/krew/issues/306) | `test/theme-6-e2e-ui-audit`      | Playwright E2E (`apps/web/e2e/theme.spec.ts`), Mobile RNTL flow, Stories audit, Type safety & Anti-Slop gate |
