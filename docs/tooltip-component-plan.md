# Tooltip Component Implementation Plan (`@krew/ui`)

This document outlines the detailed architecture, suggested anatomy, visual styling, accessibility features, and step-by-step implementation plan for adding an accessible, floating **Tooltip** component to the `@krew/ui` package using **`@base-ui/react/tooltip`**.

---

## 1. Overview & Objectives

- **Target Package**: `packages/ui` (`@krew/ui`) with shared logic in `packages/ui-shared` (`@krew/ui-shared`).
- **Underlying Primitive**: `@base-ui/react/tooltip` (version `^1.9.0` already installed in the monorepo).
- **Core Use Cases**:
  - Contextual help for icon-only buttons (e.g. toolbars, headers, table row action buttons).
  - Navigation aid in collapsed sidebar icon rails (`w-16` mode).
  - Truncated text previews and status tag explanations.
  - Displaying keyboard shortcuts alongside action descriptions.

---

## 2. Suggested Component Anatomy

The component provides a **Compound API** for full compositional freedom alongside an **Ergonomic Shorthand API** for the most frequent 95% use cases.

### Hierarchy Diagram

```mermaid
graph TD
  Provider["Tooltip.Provider (Group & delay coordinator)"]
  Root["Tooltip.Root (State & open orchestration)"]
  Trigger["Tooltip.Trigger (Anchor element / asChild)"]
  Portal["Tooltip.Portal (Body teleportation)"]
  Positioner["Tooltip.Positioner (Floating UI coordinates & collisions)"]
  Popup["Tooltip.Popup / Tooltip.Content (Styled surface container)"]
  Arrow["Tooltip.Arrow (Directional tip)"]
  Content["Tooltip Content (Label + optional Shortcut badge)"]

  Provider --> Root
  Root --> Trigger
  Root --> Portal
  Portal --> Positioner
  Positioner --> Popup
  Popup --> Arrow
  Popup --> Content
```

### Component Parts Specification

| Part                                         | Base UI Equivalent       | Description & Responsibility                                                                                                                                                         |
| :------------------------------------------- | :----------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`Tooltip.Provider`**                       | `BaseTooltip.Provider`   | Shared delay coordinator across multiple tooltips. Once one tooltip opens, adjacent tooltips open instantly within a timeout window (crucial for toolbars & icon rails).             |
| **`Tooltip.Root`**                           | `BaseTooltip.Root`       | State orchestrator. Manages `open`, `defaultOpen`, `onOpenChange`, delays, and hover/focus tracking.                                                                                 |
| **`Tooltip.Trigger`**                        | `BaseTooltip.Trigger`    | The interactive anchor element. Supports `asChild` and `render` props to wrap existing buttons or links without adding extra wrapper nodes.                                          |
| **`Tooltip.Portal`**                         | `BaseTooltip.Portal`     | Teleports the floating layer outside normal DOM hierarchy to avoid parent clipping (`overflow: hidden`) and stacking issues.                                                         |
| **`Tooltip.Positioner`**                     | `BaseTooltip.Positioner` | Computes floating position relative to anchor. Handles side (`top`, `bottom`, `left`, `right`), alignment (`start`, `center`, `end`), side offset, and automatic collision flipping. |
| **`Tooltip.Popup`** _(or `Tooltip.Content`)_ | `BaseTooltip.Popup`      | The visible bubble container (`bg-text text-surface`, shadow, rounded-button, micro-transitions).                                                                                    |
| **`Tooltip.Arrow`**                          | `BaseTooltip.Arrow`      | Directional arrow seamlessly positioned on the bubble edge pointing toward the trigger.                                                                                              |
| **`Tooltip` (Shorthand)**                    | Composite Wrapper        | Convenience wrapper packaging `Root + Trigger + Portal + Positioner + Popup + Arrow` into `<Tooltip content="..." shortcut="⌘K">{children}</Tooltip>`.                               |

---

## 3. API Design

### A. Compound Component API (Full Composition)

Used for rich tooltips, custom trigger logic, or specific portal targets:

```tsx
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Tooltip } from "@krew/ui/components/tooltip"

export function ToolbarSettings() {
  return (
    <Tooltip.Provider delay={400} closeDelay={100} timeout={300}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <Button variant="ghost" size="icon" aria-label="Settings">
            <Icon name="Settings" size={16} />
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner side="top" sideOffset={6}>
            <Tooltip.Popup>
              <span>Account preferences & workspace configuration</span>
              <Tooltip.Arrow />
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
```

### B. Ergonomic Shorthand API (95% Daily Usage)

Used for rapid markup when labelling buttons or actions:

```tsx
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Tooltip } from "@krew/ui/components/tooltip"

export function ActionButtons() {
  return (
    <div className="flex gap-2">
      <Tooltip content="Edit profile" shortcut="⌘E" side="top">
        <Button variant="ghost" size="icon" aria-label="Edit profile">
          <Icon name="Pencil" size={16} />
        </Button>
      </Tooltip>

      <Tooltip content="Archive item" shortcut="⌘D" side="bottom">
        <Button variant="ghost" size="icon" aria-label="Archive item">
          <Icon name="Archive" size={16} />
        </Button>
      </Tooltip>
    </div>
  )
}
```

---

## 4. Visual Design & Token Integration

- **Surface & High Contrast**: Inverted bubble contrast so tooltips stand out against both light and dark application surfaces:
  - Container classes: `bg-text text-surface shadow-md rounded-button px-2.5 py-1 text-xs font-medium`.
  - Dark mode support: `dark:bg-surface dark:text-text dark:border dark:border-border`.
- **Keyboard Shortcut Tag**:
  - Rendered inline: `<kbd className="ml-1.5 rounded border border-white/20 bg-white/10 px-1 py-0.5 text-[10px] font-mono opacity-80">{shortcut}</kbd>`.
- **Arrow Alignment**:
  - Seamless rotated box: `size-2 rotate-45 bg-text data-[side=top]:-bottom-1 data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1`.
- **Micro-Animations & Transitions**:
  - Subtle fade + scale in/out:
    `data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 duration-150`.
  - Group hovering: Base UI passes `data-instant` when opening within the group timeout, skipping animations for snappier UI.
  - Reduced motion safety: `motion-reduce:transition-none motion-reduce:animate-none`.

---

## 5. Accessibility Specifications (WCAG 2.1 AA)

- **Hover & Focus Triggers**: Triggerable on both pointer hover and keyboard `focusin`.
- **Non-Modal & Focus Preservation**: Tooltip popup never steals or traps keyboard focus. Focus remains on the trigger.
- **Escape Key Dismissal**: Pressing `Escape` closes the open tooltip immediately without needing to move focus away.
- **Hoverable Popup (WCAG 1.4.13)**: The user can move the pointer over the tooltip popup without it dismissing, allowing inspection of content.
- **Screen Reader Semantics**:
  - Base UI dynamically injects `role="tooltip"` and links `aria-describedby` or `aria-labelledby` from the trigger to the popup ID.

---

## 6. Monorepo File & Package Layout

```
packages/
├── ui-shared/
│   └── src/
│       └── tooltip/
│           ├── index.ts                # Placements, sideOffset defaults, shared types
│           └── tooltip.test.ts         # Unit tests for shared config & placement helpers
└── ui/
    └── src/
        └── components/
            └── tooltip/
                ├── index.ts            # Public export entrypoint
                ├── tooltip.tsx         # Compound components + Shorthand wrapper
                ├── tooltip.stories.tsx # Storybook CSF 3 stories & play tests
                ├── tooltip.test.tsx    # Vitest Happy DOM unit tests
                └── tooltip.mdx         # Storybook documentation page
docs/
└── components.md                       # Required registry section (verified by check:components-doc)
```

---

## 7. Step-by-Step Implementation Roadmap

### Phase 1: Shared Constants & Types (`@krew/ui-shared`)

1. Create `packages/ui-shared/src/tooltip/index.ts`:
   - Export `TOOLTIP_SIDES = ["top", "bottom", "left", "right"] as const`.
   - Export `TOOLTIP_ALIGNS = ["start", "center", "end"] as const`.
   - Export `TOOLTIP_CONFIG`:
     ```ts
     export const TOOLTIP_CONFIG = {
       side: "top",
       align: "center",
       sideOffset: 6,
       alignOffset: 0,
       collisionPadding: 8,
       arrowPadding: 6,
       delay: 400,
       closeDelay: 100,
       timeout: 300,
     } as const
     ```
   - Export types `TooltipSide`, `TooltipAlign`, `TooltipPlacement`.
2. Add `packages/ui-shared/src/tooltip/tooltip.test.ts` to test placement helpers.

### Phase 2: Web Primitive Implementation (`@krew/ui`)

1. Create `packages/ui/src/components/tooltip/tooltip.tsx`:
   - Import `Tooltip as BaseTooltip` from `@base-ui/react/tooltip`.
   - Implement `TooltipProvider`, `TooltipRoot`, `TooltipTrigger` (with `asChild` support), `TooltipPortal`, `TooltipPositioner`, `TooltipPopup`, `TooltipArrow`.
   - Implement convenient `Tooltip` shorthand wrapper component.
   - Compose compound export: `Object.assign(TooltipShorthandOrRoot, { Root, Trigger, Portal, Positioner, Popup, Content, Arrow, Provider })`.
2. Create `packages/ui/src/components/tooltip/index.ts`:
   - Re-export all parts and prop types.

### Phase 3: Storybook & Testing

1. Create `packages/ui/src/components/tooltip/tooltip.stories.tsx`:
   - `Default`: Basic hover and focus demonstration.
   - `Placements`: Matrix of all 4 sides (`top`, `bottom`, `left`, `right`) and alignments (`start`, `center`, `end`).
   - `WithShortcut`: Tooltip with key command badge (`⌘K`, `Ctrl+S`).
   - `GroupedProvider`: Multiple adjacent icon buttons sharing `Tooltip.Provider` to demonstrate grouped instant display.
   - `DisabledTrigger`: Tooltip around disabled button using custom wrapper.
2. Create `packages/ui/src/components/tooltip/tooltip.test.tsx`:
   - Verify SSR rendering does not crash.
   - Test open on trigger focus / pointer enter.
   - Test dismiss on `Escape` key press.
   - Test shorthand component renders correct `role="tooltip"`.
3. Create `packages/ui/src/components/tooltip/tooltip.mdx`:
   - Component documentation and code snippets.

### Phase 4: Monorepo Documentation & Validation

1. Add `### Tooltip` section to `docs/components.md` with source link, parts, props, and mobile notes (`@krew/ui-native` note on native tooltips / press-and-hold hints).
2. Run validation pipeline:
   ```bash
   bun run check:components-doc
   bun run lint
   bun run typecheck
   bun run test
   ```

---

## 8. Decisions & Feedback Points

> [!NOTE]
> Please review and confirm the following design decisions before execution begins:
>
> 1. **Default Surface Style**: Do you prefer the inverted high-contrast bubble (`bg-text text-surface` in light mode, dark border in dark mode) as the default, or a subtle card-style surface (`bg-surface text-text border border-border`)?
> 2. **Default Delay**: We suggest a 400ms open delay so tooltips don't flash during casual mouse movement across the screen. Does this delay work for your workflows?
> 3. **Default Side**: Should the default orientation be `top` (standard tooltip pattern) or `bottom`?
