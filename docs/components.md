# Components

> Which UI components exist, on which platform, and how to use them. Facts come from the source files in `packages/ui` and `packages/ui-native`.
> **Read this before using, changing or adding a UI component.**

---

## Rules

- Use these components. Never re-implement one inside an app.
- ESLint enforces it ([`packages/eslint-config/base.js`](../packages/eslint-config/base.js) `restrictedImportsRule`, every package):
  - raw `Text` from `react-native` → use `Typography` from `@krew/ui-native`.
  - raw `Button`, `TouchableOpacity`, `TouchableHighlight`, `Pressable` from `react-native` → use `Button` from `@krew/ui-native`.
  - Only `packages/ui-native/src/components/*` turns this rule off, because the primitives live there.
- Web apps also get `webTextRestrictionRule` ([`packages/eslint-config/next.js`](../packages/eslint-config/next.js), used by `apps/web`):
  - raw `<h1>`–`<h6>` and `<p>` without a `className` → use `Typography` from `@krew/ui`.
  - raw `<button>` → use `Button` from `@krew/ui`.
- Tokens only: no hard-coded colors, sizes or font families. Use the token classes and values from [design.md §1–4](./design.md#1-color-palette-tokens-figma-variables) and `@krew/tokens` ([`packages/tokens/src/tokens.ts`](../packages/tokens/src/tokens.ts)). `color` props take a `ColorName` from `@krew/tokens`.
- A new or changed component ships, in the same PR: its `.test.tsx`, its story, and its section + coverage row in this doc. CI (`bun run check:components-doc`) fails when a component file has no section here.

---

## Coverage

One row per [design.md §6](./design.md#6-components) component.

| #   | Component                                                                                     | Web (`@krew/ui`)                                                   | Native (`@krew/ui-native`)                                           |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| 1   | [Button](./design.md#component-1-button)                                                      | [Button](#button)                                                  | [Button](#button-1)                                                  |
| 2   | [Swipe-to-Confirm Button](./design.md#component-2-swipe-to-confirm-button-swipe-to-check-in)  | not built                                                          | not built                                                            |
| 3   | [Badge & Skeleton](./design.md#component-3-badge--skeleton)                                   | [Badge](#badge), [Skeleton](#skeleton)                             | [Badge](#badge-1), [Skeleton](#skeleton-1)                           |
| 4   | [Segmented Control](./design.md#component-4-segmented-control)                                | not built                                                          | not built                                                            |
| 5   | [Card & Bento Grid Tiles](./design.md#component-5-card--bento-grid-tiles)                     | not built                                                          | not built                                                            |
| 6   | [The Punch Card](./design.md#component-6-the-punch-card-hero-home-component)                  | not built                                                          | not built                                                            |
| 7   | [Leave Balance Tile](./design.md#component-7-leave-balance-tile)                              | not built                                                          | not built                                                            |
| 8   | [List Item & Swipeable Action Card](./design.md#component-8-list-item--swipeable-action-card) | not built                                                          | not built                                                            |
| 9   | [Date Block](./design.md#component-9-date-block)                                              | not built                                                          | not built                                                            |
| 10  | [Calendar Month View](./design.md#component-10-calendar-month-view)                           | not built                                                          | not built                                                            |
| 11  | [Form Inputs & Selectors](./design.md#component-11-form-inputs--selectors)                    | [Input](#input) (text input only; no textarea, date-range, select) | [Input](#input-1) (text input only; no textarea, date-range, select) |
| 12  | [Bottom Sheet](./design.md#component-12-bottom-sheet)                                         | not built                                                          | [BottomSheet](#bottomsheet)                                          |
| 13  | [Floating Pill Bottom Nav + FAB](./design.md#component-13-floating-pill-bottom-nav--fab)      | not built                                                          | not built                                                            |
| 14  | [Top Bar](./design.md#component-14-top-bar)                                                   | not built                                                          | not built                                                            |
| 15  | [Avatar & Avatar Group](./design.md#component-15-avatar--avatar-group)                        | not built                                                          | not built                                                            |
| 16  | [System States & Feedback](./design.md#component-16-system-states--feedback)                  | [Skeleton](#skeleton) only (no toast, empty, error state)          | [Skeleton](#skeleton-1) only (no toast, empty, error state)          |
| 17  | [Kudos Card](./design.md#component-17-kudos-card)                                             | not built                                                          | not built                                                            |
| 18  | [Activity Timeline Item](./design.md#component-18-activity-timeline-item)                     | not built                                                          | not built                                                            |

Components in code that are not one of the 18:

| Component  | Web (`@krew/ui`)          | Native (`@krew/ui-native`)  | Spec                                                           |
| ---------- | ------------------------- | --------------------------- | -------------------------------------------------------------- |
| Field      | [Field](#field)           | [Field](#field-1)           | label / description / error wrapper for §11 inputs             |
| Icon       | [Icon](#icon)             | [Icon](#icon-1)             | [design.md §5](./design.md#5-iconography-system)               |
| Typography | [Typography](#typography) | [Typography](#typography-1) | [design.md §3](./design.md#3-typography-hierarchy-font-outfit) |
| Modal      | [Modal](#modal)           | not built                   | not in design.md                                               |
| Carousel   | not built                 | [Carousel](#carousel)       | not in design.md                                               |

`@krew/ui-native` also exports illustrations (`ChaiIllustration`, `CrewRingIllustration`, `NamasteIllustration`, `PostcardIllustration` from `src/illustration`) and the `useReducedMotion` hook. They are not component files and have no section here.

Anchors: web sections come first, so a native section with the same name gets the `-1` suffix (`#button-1`).

---

## Web — @krew/ui

- Import from the root: `import { Button } from "@krew/ui"`. A single file is also exported as `@krew/ui/components/<file>`.
- The app must import `@krew/ui/globals.css` once (tokens, `skeleton-shimmer`, reduced-motion rules).
- Every part accepts `className`; merge order puts the caller's `className` last.

### Badge

**Source:** [`packages/ui/src/components/badge.tsx`](../packages/ui/src/components/badge.tsx)

**Import:** `import { Badge } from "@krew/ui"`

**API:** `<Badge>` renders a `<span>` (forwards ref) and accepts all `<span>` attributes.

| Prop      | Type / values                                                       | Default     |
| --------- | ------------------------------------------------------------------- | ----------- |
| `variant` | `"success"` \| `"warning"` \| `"danger"` \| `"info"` \| `"neutral"` | `"neutral"` |

| Part          | Renders                                                      | Props                                                                       |
| ------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Badge.Dot`   | 6px `<span>` in the variant's status color                   | `<span>` attributes                                                         |
| `Badge.Label` | `Typography` `span`, `caption-12-medium`, variant text color | `<span>` attributes                                                         |
| `Badge.Icon`  | `Icon` in `currentColor`                                     | `name: IconName` (required), `size?: IconSize` (default `14`), `className?` |

Parts throw when used outside `<Badge>`. Variant → token: `success` → `status-approved`, `warning` → `status-pending`, `danger` → `status-rejected`, `info` → `status-upcoming`, `neutral` → `status-holiday`.

**Example:**

```tsx
<Badge variant="success">
  <Badge.Dot />
  <Badge.Label>Approved</Badge.Label>
</Badge>
```

**Accessibility:** `Badge.Dot` and `Badge.Icon` are `aria-hidden`. The root has no role; the label text is what screen readers read, so always include `Badge.Label` (or other text).

**Tests / Story / Spec:** [`badge.test.tsx`](../packages/ui/src/components/badge.test.tsx) · [`badge.stories.tsx`](../apps/storybook/stories/components/badge/badge.stories.tsx) · [design.md Component 3](./design.md#component-3-badge--skeleton)

### Button

**Source:** [`packages/ui/src/components/button.tsx`](../packages/ui/src/components/button.tsx)

**Import:** `import { Button } from "@krew/ui"`

**API:** renders a `<button>` (forwards ref) and accepts all `<button>` attributes. Not compound: put an `Icon` and text in `children`.

| Prop       | Type / values                                                             | Default     |
| ---------- | ------------------------------------------------------------------------- | ----------- |
| `variant`  | `"primary"` \| `"secondary"` \| `"ghost"` \| `"destructive"`              | `"primary"` |
| `size`     | `"sm"` (h36) \| `"md"` (h44) \| `"lg"` (h52)                              | `"md"`      |
| `loading`  | `boolean` — disables the button and sets `aria-busy`. Renders no spinner. | `false`     |
| `disabled` | `boolean`                                                                 | `false`     |
| `type`     | `"button"` \| `"submit"` \| `"reset"`                                     | `"button"`  |

**Example:**

```tsx
<Button variant="secondary" size="lg" onClick={() => setOpen(true)}>
  <Icon name="Plus" size="sm" color="currentColor" />
  Apply leave
</Button>
```

**Accessibility:** native `<button>`; `focus-visible` ring in `brand`; `disabled` or `loading` sets `disabled`, `aria-disabled="true"` and `pointer-events-none`; `loading` sets `aria-busy="true"`. Icon-only buttons need an `aria-label` from the caller.

**Tests / Story / Spec:** [`button.test.tsx`](../packages/ui/src/components/button.test.tsx) · [`button.stories.tsx`](../apps/storybook/stories/components/button/button.stories.tsx) · [design.md Component 1](./design.md#component-1-button)

### Field

**Source:** [`packages/ui/src/components/field.tsx`](../packages/ui/src/components/field.tsx)

**Import:** `import { Field } from "@krew/ui"` (also exports `useField`, `FieldContext`)

**API:** `<Field>` renders a column `<div>` and shares ids and state with its parts and with `Input` / `InputGroup.Input` inside it.

| Prop       | Type / values                                              | Default         |
| ---------- | ---------------------------------------------------------- | --------------- |
| `id`       | `string` — used as the control's `id`                      | `React.useId()` |
| `invalid`  | `boolean` — shows `Field.Error`, hides `Field.Description` | `false`         |
| `disabled` | `boolean`                                                  | `false`         |
| `readOnly` | `boolean`                                                  | `false`         |
| `required` | `boolean` — `false` adds "(optional)" to the label         | `true`          |

| Part                | Renders                                                                                 | Props                                                    |
| ------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `Field.Label`       | `<label htmlFor={control id}>`, `body-14-medium`                                        | `optional?: boolean`, `<label>` attributes               |
| `Field.Description` | `<p>` `caption-12` `text-muted`; hidden while an error shows                            | `<p>` attributes                                         |
| `Field.Error`       | `<p>` `caption-12-medium` `status-rejected` + `WarningCircle` icon; only when `invalid` | `announce?: boolean` (default `false`), `<p>` attributes |

**Example:**

```tsx
<Field invalid={Boolean(error)}>
  <Field.Label>Reason</Field.Label>
  <Input placeholder="Family function" />
  <Field.Description>Your manager sees this.</Field.Description>
  <Field.Error>{error}</Field.Error>
</Field>
```

**Accessibility:** label is linked to the control by `htmlFor`/`id`; the input gets `aria-describedby` (error id when invalid, else description id), `aria-invalid`, `aria-required`, `aria-readonly`. `Field.Error announce` adds `role="alert"`; pass it when the error appears after submit.

**Tests / Story / Spec:** [`field.test.tsx`](../packages/ui/src/components/field.test.tsx) · no story (used inside [`modal.stories.tsx`](../apps/storybook/stories/components/modal/modal.stories.tsx)) · not in design.md (wraps [Component 11](./design.md#component-11-form-inputs--selectors))

### Icon

**Source:** [`packages/ui/src/components/icon.tsx`](../packages/ui/src/components/icon.tsx)

**Import:** `import { Icon } from "@krew/ui"` (also exports `ICON_REGISTRY`, `ICON_SIZES`, `IconName`)

**API:** renders a `lucide-react` icon from `ICON_REGISTRY`.

| Prop          | Type / values                                         | Default                     |
| ------------- | ----------------------------------------------------- | --------------------------- |
| `name`        | `IconName` (required) — a key of `ICON_REGISTRY`      | —                           |
| `size`        | `"sm"` (20) \| `"md"` (22) \| `"lg"` (24) \| `number` | `"md"`                      |
| `color`       | `ColorName` \| `"currentColor"`                       | `"text"`                    |
| `strokeWidth` | `number`                                              | `1.5`                       |
| `aria-label`  | `string`                                              | —                           |
| `aria-hidden` | `boolean`                                             | `true` when no `aria-label` |

`IconName`: `House`, `CalendarCheck`, `Umbrella`, `UsersThree`, `Users`, `Plus`, `Check`, `CheckCircle`, `X`, `XCircle`, `CaretRight`, `CaretLeft`, `CaretDown`, `CaretUp`, `CaretDoubleRight`, `ChevronRight`, `ChevronLeft`, `ChevronDown`, `ChevronUp`, `ChevronsRight`, `BellSimple`, `Bell`, `Heart`, `Coffee`, `FirstAid`, `AirplaneTilt`, `Plane`, `ArrowsClockwise`, `Clock`, `Search`, `Filter`, `Sun`, `Moon`, `Gear`, `Settings`, `User`, `Sparkle`, `Sparkles`, `ChatTeardrop`, `MessageSquare`, `Envelope`, `WarningCircle`, `Eye`, `EyeSlash`.

Every name is also a part: `Icon.Plus`, `Icon.BellSimple`, … taking the same props minus `name`.

**Example:**

```tsx
<Icon name="BellSimple" size="lg" aria-label="Notifications" />
<Icon.Plus size="sm" color="brand-text" />
```

**Accessibility:** decorative by default (`aria-hidden`). Pass `aria-label` when the icon carries meaning on its own.

**Tests / Story / Spec:** [`icon.test.tsx`](../packages/ui/src/components/icon.test.tsx) · [`icons.stories.tsx`](../apps/storybook/stories/foundations/icons/icons.stories.tsx) · [design.md §5](./design.md#5-iconography-system)

### Input

**Source:** [`packages/ui/src/components/input.tsx`](../packages/ui/src/components/input.tsx)

**Import:** `import { Input, InputGroup } from "@krew/ui"`

**API:** `Input` is `InputGroup` + `InputGroup.Input` in one. Both read `invalid` / `disabled` / `readOnly` / `required` / ids from an enclosing `Field` when not passed.

`Input` (forwards ref to `<input>`) — all `<input>` attributes plus:

| Prop               | Type / values                 | Default                    |
| ------------------ | ----------------------------- | -------------------------- |
| `invalid`          | `boolean`                     | from `Field`, else `false` |
| `wrapperClassName` | `string` — class on the group | —                          |

| Part                | Renders                                                       | Props                                                                                                      |
| ------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `InputGroup`        | 48px bordered `<div>`; click on empty space focuses the input | `invalid?`, `disabled?`, `readOnly?`, `data-state?` (`"focus"` forces the focus style), `<div>` attributes |
| `InputGroup.Prefix` | leading `<div>` in `text-muted`                               | `<div>` attributes                                                                                         |
| `InputGroup.Suffix` | trailing `<div>` in `text-muted`                              | `inset?: "default"` \| `"button"` (default `"default"`; `"button"` pulls a trailing button to the edge)    |
| `InputGroup.Input`  | the `<input>` (forwards ref)                                  | same as `Input` minus `wrapperClassName`                                                                   |

**Example:**

```tsx
<InputGroup>
  <InputGroup.Prefix>
    <Icon name="Search" size="sm" color="currentColor" />
  </InputGroup.Prefix>
  <InputGroup.Input placeholder="Search people" aria-label="Search people" />
</InputGroup>
```

**Accessibility:** sets `aria-invalid`, `aria-required`, `aria-readonly` and `aria-describedby` (from `Field`). Focus shows a `brand` border via `focus-within`. Outside a `Field`, the caller must label the input (`aria-label` or its own `<label>`).

**Tests / Story / Spec:** [`input.test.tsx`](../packages/ui/src/components/input.test.tsx) · [`input.stories.tsx`](../apps/storybook/stories/components/input/input.stories.tsx) · [design.md Component 11](./design.md#component-11-form-inputs--selectors)

### Modal

**Source:** [`packages/ui/src/components/modal.tsx`](../packages/ui/src/components/modal.tsx)

**Import:** `import { Modal } from "@krew/ui"`

**API:** built on `@base-ui/react` `Dialog`. `<Modal>` renders no DOM; it holds open state.

| Prop           | Type / values                                          | Default |
| -------------- | ------------------------------------------------------ | ------- |
| `open`         | `boolean` (controlled)                                 | —       |
| `defaultOpen`  | `boolean` (uncontrolled)                               | —       |
| `onOpenChange` | `(open: boolean) => void`                              | —       |
| `dismissible`  | `boolean` — `false` ignores Escape and backdrop clicks | `true`  |

| Part                | Renders                                                                 | Props                                                                                     |
| ------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `Modal.Trigger`     | `<button>` that opens the modal                                         | `asChild?: boolean` (merge into the single child, e.g. a `Button`), `<button>` attributes |
| `Modal.Backdrop`    | portal + fixed `overlay` at 45% opacity                                 | `className?`                                                                              |
| `Modal.Content`     | portal + centered popup, `max-w-lg`, `rounded-sheet`, `surface`         | `<div>` attributes                                                                        |
| `Modal.Header`      | padded `<div>` (right padding leaves room for the close button)         | `<div>` attributes                                                                        |
| `Modal.Title`       | `Typography` `h2` `heading-20`; names the dialog                        | `className?`, `children`                                                                  |
| `Modal.Description` | `Typography` `p` `body-14` `text-muted`; describes the dialog           | `className?`, `children`                                                                  |
| `Modal.CloseButton` | 32px `X` button, top-right                                              | `aria-label?` (default `"Close"`), `<button>` attributes                                  |
| `Modal.Body`        | scrollable `<div>`                                                      | `<div>` attributes                                                                        |
| `Modal.Footer`      | `<div>` with top border; stacked on mobile, right-aligned row from `sm` | `<div>` attributes                                                                        |

**Example:**

```tsx
<Modal open={open} onOpenChange={setOpen}>
  <Modal.Trigger asChild>
    <Button>Apply for leave</Button>
  </Modal.Trigger>
  <Modal.Backdrop />
  <Modal.Content>
    <Modal.Header>
      <Modal.Title>Apply for leave</Modal.Title>
      <Modal.Description>
        Your manager is notified when you submit.
      </Modal.Description>
      <Modal.CloseButton />
    </Modal.Header>
    <Modal.Body>…</Modal.Body>
    <Modal.Footer>
      <Button variant="secondary" onClick={() => setOpen(false)}>
        Cancel
      </Button>
      <Button onClick={() => setOpen(false)}>Submit</Button>
    </Modal.Footer>
  </Modal.Content>
</Modal>
```

**Accessibility:** popup has `role="dialog"` and `aria-modal="true"`, is named by `Modal.Title` and described by `Modal.Description`; focus moves in and is trapped (Base UI); Escape and backdrop close unless `dismissible={false}`; `motion-reduce` drops the scale animation. Always render a `Modal.Title`.

**Tests / Story / Spec:** [`modal.test.tsx`](../packages/ui/src/components/modal.test.tsx) · [`modal.stories.tsx`](../apps/storybook/stories/components/modal/modal.stories.tsx) · not in design.md

### Skeleton

**Source:** [`packages/ui/src/components/skeleton.tsx`](../packages/ui/src/components/skeleton.tsx)

**Import:** `import { Skeleton } from "@krew/ui"`

**API:** renders a `<div class="skeleton-shimmer">` (forwards ref), accepts `<div>` attributes.

| Prop      | Type / values                                                                                | Default  |
| --------- | -------------------------------------------------------------------------------------------- | -------- |
| `variant` | `"text"` (h16, full width) \| `"circular"` (40×40) \| `"rectangular"` (h120, `rounded-card`) | `"text"` |
| `width`   | `string` \| `number` (inline style)                                                          | variant  |
| `height`  | `string` \| `number` (inline style)                                                          | variant  |
| `radius`  | `"card"` \| `"button"` \| `"chip"` \| `"none"`                                               | variant  |

**Example:**

```tsx
<Skeleton variant="circular" />
<Skeleton variant="text" width="60%" />
<Skeleton variant="rectangular" height={110} radius="card" />
```

**Accessibility:** `role="status"` with `aria-hidden="true"`, so screen readers skip it; announce loading on the container yourself if needed. Shimmer (1500ms) stops under `prefers-reduced-motion` (rule in `globals.css`).

**Tests / Story / Spec:** [`skeleton.test.tsx`](../packages/ui/src/components/skeleton.test.tsx) · [`skeleton.stories.tsx`](../apps/storybook/stories/components/skeleton/skeleton.stories.tsx) · [design.md Component 3](./design.md#component-3-badge--skeleton)

### Typography

**Source:** [`packages/ui/src/components/typography.tsx`](../packages/ui/src/components/typography.tsx)

**Import:** `import { Typography } from "@krew/ui"`

**API:** polymorphic text; accepts the props of the element set by `as`.

| Prop      | Type / values                                                                                                                      | Default            |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `variant` | `"display-28"` \| `"heading-20"` \| `"subhead-16"` \| `"body-14"` \| `"body-14-medium"` \| `"caption-12"` \| `"caption-12-medium"` | `"body-14"`        |
| `color`   | `ColorName`                                                                                                                        | `"text"`           |
| `as`      | any element type                                                                                                                   | by variant (below) |

Default tag: `display-28` → `h1`, `heading-20` → `h2`, `subhead-16` → `h3`, `body-14*` → `p`, `caption-12*` → `span`.

**Example:**

```tsx
<Typography variant="heading-20">Leave balance</Typography>
<Typography as="span" variant="caption-12" color="text-muted">
  4 days left of 10
</Typography>
```

**Accessibility:** heading variants render real `h1`–`h3`. Set `as` to keep the page's heading order correct (e.g. `as="h3"` for a `heading-20` under an `h2`).

**Tests / Story / Spec:** [`typography.test.tsx`](../packages/ui/src/components/typography.test.tsx) · [`typography.stories.tsx`](../apps/storybook/stories/foundations/typography/typography.stories.tsx) · [design.md §3](./design.md#3-typography-hierarchy-font-outfit)

---

## Native — @krew/ui-native

- Import from the root: `import { Button } from "@krew/ui-native"`. A single file is also exported as `@krew/ui-native/components/<file>`.
- Styling is NativeWind `className` with the preset `@krew/ui-native/preset`.
- Peer dependencies: `@gorhom/bottom-sheet`, `expo-haptics`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-svg`.

### Badge

**Source:** [`packages/ui-native/src/components/badge.tsx`](../packages/ui-native/src/components/badge.tsx)

**Import:** `import { Badge } from "@krew/ui-native"`

**API:** `<Badge>` renders a `View` row (min-h 24, `rounded-chip`), accepts `ViewProps`. Use the shorthand props **or** parts as children (children win).

| Prop      | Type / values                                                       | Default     |
| --------- | ------------------------------------------------------------------- | ----------- |
| `variant` | `"success"` \| `"warning"` \| `"danger"` \| `"info"` \| `"neutral"` | `"neutral"` |
| `label`   | `string`                                                            | —           |
| `icon`    | `IconName`                                                          | —           |
| `dot`     | `boolean`                                                           | —           |

| Part          | Renders                                         | Props                                                                    |
| ------------- | ----------------------------------------------- | ------------------------------------------------------------------------ |
| `Badge.Dot`   | 6px `View` in the variant's status color        | `ViewProps`                                                              |
| `Badge.Label` | `Typography` `caption-12-medium`, variant color | `TextProps`, `color?: ColorName`                                         |
| `Badge.Icon`  | `Icon`, variant color                           | `name: IconName` (required), `size?` (default `14`), `color?: ColorName` |

Parts must be **direct** children of `<Badge>` (it injects their color); elsewhere they throw.

**Example:**

```tsx
<Badge variant="warning" label="Pending" dot />

<Badge variant="success">
  <Badge.Icon name="CheckCircle" />
  <Badge.Label>Approved</Badge.Label>
</Badge>
```

**Accessibility:** root has `accessibilityRole="text"`. Always give a `label` / `Badge.Label`; a dot or icon alone carries no text.

**Tests / Story / Spec:** [`badge.test.tsx`](../packages/ui-native/src/components/badge.test.tsx) · [`badge.stories.tsx`](../packages/ui-native/src/components/badge.stories.tsx) · [design.md Component 3](./design.md#component-3-badge--skeleton)

### BottomSheet

**Source:** [`packages/ui-native/src/components/bottom-sheet.tsx`](../packages/ui-native/src/components/bottom-sheet.tsx)

**Import:** `import { BottomSheet } from "@krew/ui-native"`

**API:** wraps `@gorhom/bottom-sheet` `BottomSheetModal`. The app root must render `GestureHandlerRootView` and `BottomSheetModalProvider` (done in [`apps/mobile/app/_layout.tsx`](../apps/mobile/app/_layout.tsx)).

| Prop               | Type / values                                                                | Default |
| ------------------ | ---------------------------------------------------------------------------- | ------- |
| `open`             | `boolean` (required, controlled)                                             | —       |
| `onOpenChange`     | `(open: boolean) => void` — called with `false` when the sheet closes itself | —       |
| `snapPoints`       | `Array<string \| number>`, ascending; omit to size to content                | —       |
| `initialSnapIndex` | `number`                                                                     | `0`     |
| `dismissible`      | `boolean` — `false` disables drag-to-dismiss and backdrop taps               | `true`  |

| Part                      | Renders                                          | Props                                                   |
| ------------------------- | ------------------------------------------------ | ------------------------------------------------------- |
| `BottomSheet.Backdrop`    | slot: `overlay` dim at 0.45; tap closes          | `dismissible?: boolean` (default `true`)                |
| `BottomSheet.Handle`      | slot: 36×4 `border` pill                         | `className?`                                            |
| `BottomSheet.Header`      | row, title left, close right                     | `className?`, `children`                                |
| `BottomSheet.Title`       | `Typography` `heading-20`                        | `TypographyProps` minus `variant`                       |
| `BottomSheet.CloseButton` | 32px `X` button; closes the sheet                | `accessibilityLabel?` (default `"Close"`), `className?` |
| `BottomSheet.Body`        | `BottomSheetScrollView`, padded above the footer | `contentContainerStyle?`, `children`                    |
| `BottomSheet.Footer`      | slot: sticky bottom row with top border          | `className?`, `children`                                |

`Backdrop`, `Handle` and `Footer` are slots: they must be direct children of `<BottomSheet>`. Omit `Backdrop` for no dim. Dismiss: drag more than 120px below the lowest snap point, or flick faster than 1000.

**Example:**

```tsx
function LeaveTypeSheet() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button onPress={() => setOpen(true)}>Pick leave type</Button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        snapPoints={["50%", "90%"]}
      >
        <BottomSheet.Backdrop />
        <BottomSheet.Handle />
        <BottomSheet.Header>
          <BottomSheet.Title>Leave type</BottomSheet.Title>
          <BottomSheet.CloseButton />
        </BottomSheet.Header>
        <BottomSheet.Body>
          <Typography>Casual leave</Typography>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <Button onPress={() => setOpen(false)}>Apply</Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </>
  )
}
```

**Accessibility:** `accessibilityViewIsModal`; title has `accessibilityRole="header"`; handle is `adjustable` with label "Sheet handle" and a drag hint; backdrop is labelled "Close sheet" when dismissible; close button is a labelled `button` with `hitSlop` 8. Reduced motion swaps the spring for a 150ms timing. A light haptic plays on snap change, not on open or close.

**Tests / Story / Spec:** [`bottom-sheet.test.tsx`](../packages/ui-native/src/components/bottom-sheet.test.tsx) · [`bottom-sheet.stories.tsx`](../packages/ui-native/src/components/bottom-sheet.stories.tsx) · [design.md Component 12](./design.md#component-12-bottom-sheet)

### Button

**Source:** [`packages/ui-native/src/components/button.tsx`](../packages/ui-native/src/components/button.tsx)

**Import:** `import { Button } from "@krew/ui-native"`

**API:** renders a `Pressable`. A string child is wrapped in `Button.Label`.

| Prop                 | Type / values                                                     | Default          |
| -------------------- | ----------------------------------------------------------------- | ---------------- |
| `variant`            | `"primary"` \| `"secondary"` \| `"ghost"` \| `"destructive"`      | `"primary"`      |
| `size`               | `"sm"` (min-h 36) \| `"md"` (min-h 44) \| `"lg"` (min-h 52)       | `"md"`           |
| `loading`            | `boolean` — disables and shows an `ActivityIndicator`             | `false`          |
| `loadingPosition`    | `"left"` \| `"right"`                                             | `"left"`         |
| `disabled`           | `boolean`                                                         | `false`          |
| `onPress`            | `(event: GestureResponderEvent) => void`                          | —                |
| `accessibilityLabel` | `string`                                                          | the string child |
| `testID`             | `string`                                                          | —                |
| `style`              | `StyleProp<ViewStyle>` \| `({ pressed }) => StyleProp<ViewStyle>` | —                |
| `className`          | `string`                                                          | —                |

| Part           | Renders                                                                                             | Props                                                                              |
| -------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `Button.Label` | `Typography` sized by `size` (`caption-12-medium` / `body-14-medium` / `subhead-16`), content color | `TextProps`, `className?`                                                          |
| `Button.Icon`  | `Icon` (20 / 20 / 22 by size), content color                                                        | `name: IconName` (required), `size?`, `color?: ColorName`, `className?`, `testID?` |

Parts throw outside `<Button>`. Pressed: opacity 0.85, scale 0.98.

**Example:**

```tsx
<Button onPress={submit}>Submit</Button>

<Button variant="secondary" loading={saving} accessibilityLabel="Apply leave" onPress={apply}>
  <Button.Icon name="Plus" />
  <Button.Label>Apply leave</Button.Label>
</Button>
```

**Accessibility:** `accessibilityRole="button"`, `accessibilityState={{ disabled, busy: loading }}`. The label defaults to a string child only — pass `accessibilityLabel` when children are parts or the button is icon-only.

**Tests / Story / Spec:** [`button.test.tsx`](../packages/ui-native/src/components/button.test.tsx) · [`button.stories.tsx`](../packages/ui-native/src/components/button.stories.tsx) · [design.md Component 1](./design.md#component-1-button)

### Carousel

**Source:** [`packages/ui-native/src/components/carousel.tsx`](../packages/ui-native/src/components/carousel.tsx)

**Import:** `import { Carousel } from "@krew/ui-native"`

**API:** paged horizontal carousel that loops from the last slide back to the first.

| Prop         | Type / values                                  | Default      |
| ------------ | ---------------------------------------------- | ------------ |
| `autoPlayMs` | `number` — advance every N ms; omit for manual | —            |
| `className`  | `string`                                       | —            |
| `style`      | `StyleProp<ViewStyle>`                         | —            |
| `testID`     | `string`                                       | `"carousel"` |

| Part                  | Renders                                                                                                | Props                              |
| --------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| `Carousel.Track`      | paging `ScrollView`; each child is one full-width slide                                                | `className?`, `style?`, `children` |
| `Carousel.Pagination` | one dot per slide; active dot is wider and fills with `brand-strong` (progress bar while auto-playing) | `className?`                       |

Parts throw outside `<Carousel>`.

**Example:**

```tsx
<Carousel autoPlayMs={5000}>
  <Carousel.Track>
    <OnboardingSlide title="Attendance" />
    <OnboardingSlide title="Leave" />
  </Carousel.Track>
  <Carousel.Pagination />
</Carousel>
```

**Accessibility:** off-screen slides are hidden from screen readers; dots are `button`s labelled "Slide i of n" with `selected` state and `hitSlop` 10. Auto-play stops while dragging, under reduced motion, and when a screen reader is on; reduced motion also turns off scroll animation.

**Tests / Story / Spec:** [`carousel.test.tsx`](../packages/ui-native/src/components/carousel.test.tsx) · [`carousel.stories.tsx`](../packages/ui-native/src/components/carousel.stories.tsx) · not in design.md

### Field

**Source:** [`packages/ui-native/src/components/field.tsx`](../packages/ui-native/src/components/field.tsx)

**Import:** `import { Field } from "@krew/ui-native"`

**API:** `<Field>` renders a column `View` (`ViewProps`) and passes state and accessibility text to a **direct** child `Input` or `InputGroup` (and the `InputGroup.Input` directly inside it).

| Prop       | Type / values                                              | Default |
| ---------- | ---------------------------------------------------------- | ------- |
| `invalid`  | `boolean` — shows `Field.Error`, hides `Field.Description` | `false` |
| `disabled` | `boolean`                                                  | `false` |
| `readOnly` | `boolean`                                                  | `false` |
| `required` | `boolean` — `false` adds "(optional)" to the label         | `true`  |
| `id`       | `string` — accepted but unused                             | —       |

| Part                | Renders                                                                      | Props                                                     |
| ------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------- |
| `Field.Label`       | `body-14-medium` text, plus "(optional)" in `text-muted`                     | `children?: string`, `optional?`, `className?`, `testID?` |
| `Field.Description` | `caption-12` `text-muted`                                                    | `children?: string`, `className?`, `testID?`              |
| `Field.Error`       | `WarningCircle` + `caption-12-medium` `status-rejected`; only when `invalid` | `children?: string`, `className?`, `testID?`              |

Label, description and error take **string** children only (they become the input's accessibility text).

**Example:**

```tsx
<Field invalid={Boolean(error)}>
  <Field.Label>Phone number</Field.Label>
  <InputGroup>
    <InputGroup.Prefix>
      <Typography color="text-muted">+91</Typography>
    </InputGroup.Prefix>
    <InputGroup.Input
      keyboardType="phone-pad"
      value={phone}
      onChangeText={setPhone}
    />
  </InputGroup>
  <Field.Description>We send a one-time code.</Field.Description>
  <Field.Error>{error}</Field.Error>
</Field>
```

**Accessibility:** the input gets `accessibilityLabel` = label text (+ ", optional"), `accessibilityHint` = error text when invalid else description, `accessibilityState.disabled`, and `editable={false}` when disabled or read-only. A label or hint set on the input itself wins.

**Tests / Story / Spec:** [`field.test.tsx`](../packages/ui-native/src/components/field.test.tsx) · no own story (shown in [`input.stories.tsx`](../packages/ui-native/src/components/input.stories.tsx)) · not in design.md (wraps [Component 11](./design.md#component-11-form-inputs--selectors))

### Icon

**Source:** [`packages/ui-native/src/components/icon.tsx`](../packages/ui-native/src/components/icon.tsx)

**Import:** `import { Icon } from "@krew/ui-native"` (also exports `ICON_REGISTRY`, `ICON_SIZES`, `IconName`)

**API:** renders a `lucide-react-native` icon. Same `ICON_REGISTRY` names as [web Icon](#icon); each is also a part (`Icon.Plus`, …).

| Prop          | Type / values                                                    | Default  |
| ------------- | ---------------------------------------------------------------- | -------- |
| `name`        | `IconName` (required)                                            | —        |
| `size`        | `"sm"` (20) \| `"md"` (22) \| `"lg"` (24) \| `number`            | `"md"`   |
| `color`       | `ColorName` \| `"currentColor"` — resolved per light/dark scheme | `"text"` |
| `strokeWidth` | `number`                                                         | `1.5`    |
| `className`   | `string`                                                         | —        |
| `testID`      | `string`                                                         | —        |

**Example:**

```tsx
<Icon name="CalendarCheck" size="md" color="module-attendance" />
<Icon.BellSimple size="lg" />
```

**Accessibility:** no accessibility props. The icon is decorative; put the label on the pressable or text around it.

**Tests / Story / Spec:** [`icon.test.tsx`](../packages/ui-native/src/components/icon.test.tsx) · [`icons.stories.tsx`](../packages/ui-native/src/foundations/icons.stories.tsx) · [design.md §5](./design.md#5-iconography-system)

### Input

**Source:** [`packages/ui-native/src/components/input.tsx`](../packages/ui-native/src/components/input.tsx)

**Import:** `import { Input, InputGroup } from "@krew/ui-native"`

**API:** `Input` is `InputGroup` + `InputGroup.Input` in one.

`Input` — all `TextInputProps` plus:

| Prop               | Type / values                              | Default |
| ------------------ | ------------------------------------------ | ------- |
| `invalid`          | `boolean` — 1.5px `status-rejected` border | `false` |
| `disabled`         | `boolean` — not editable, 50% opacity      | `false` |
| `readOnly`         | `boolean` — not editable, `bg` background  | `false` |
| `wrapperClassName` | `string` — class on the group              | —       |
| `ref`              | `React.Ref<TextInput>`                     | —       |

| Part                | Renders                                                                        | Props                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InputGroup`        | 48px bordered `Pressable` row; passes state to its direct `InputGroup.Input`   | `invalid?`, `disabled?`, `readOnly?`, `forceFocused?` (default `false`; draws the 1.5px `brand` focus border), `accessibilityLabel?`, `accessibilityHint?`, `ViewProps` |
| `InputGroup.Prefix` | leading `View`                                                                 | `ViewProps`                                                                                                                                                             |
| `InputGroup.Suffix` | trailing `View`                                                                | `inset?: "default"` \| `"button"` (default `"default"`), `ViewProps`                                                                                                    |
| `InputGroup.Input`  | `TextInput` in `body-14`, token text / placeholder / cursor / selection colors | same as `Input` minus `wrapperClassName`                                                                                                                                |

The focus border is drawn only when `forceFocused` is set; the group does not track focus itself.

**Example:**

```tsx
<Input
  placeholder="Search people"
  accessibilityLabel="Search people"
  value={query}
  onChangeText={setQuery}
/>
```

**Accessibility:** `accessibilityState.disabled` on group and input; `accessibilityLabel` / `accessibilityHint` pass from the group to the input. Outside a `Field`, the caller must pass `accessibilityLabel`.

**Tests / Story / Spec:** [`input.test.tsx`](../packages/ui-native/src/components/input.test.tsx) · [`input.stories.tsx`](../packages/ui-native/src/components/input.stories.tsx) · [design.md Component 11](./design.md#component-11-form-inputs--selectors)

### Skeleton

**Source:** [`packages/ui-native/src/components/skeleton.tsx`](../packages/ui-native/src/components/skeleton.tsx)

**Import:** `import { Skeleton } from "@krew/ui-native"`

**API:** `Animated.View` with an SVG gradient shine sweeping every 1500ms.

| Prop        | Type / values                                                                                | Default      |
| ----------- | -------------------------------------------------------------------------------------------- | ------------ |
| `variant`   | `"text"` (h16, full width) \| `"circular"` (40×40) \| `"rectangular"` (h120, `rounded-card`) | `"text"`     |
| `width`     | `DimensionValue`                                                                             | variant      |
| `height`    | `DimensionValue`                                                                             | variant      |
| `radius`    | `"card"` \| `"button"` \| `"chip"` \| `"none"`                                               | variant      |
| `className` | `string`                                                                                     | —            |
| `style`     | `StyleProp<ViewStyle>`                                                                       | —            |
| `testID`    | `string`                                                                                     | `"skeleton"` |

**Example:**

```tsx
<Skeleton variant="circular" />
<Skeleton variant="text" width="60%" />
<Skeleton variant="rectangular" height={110} radius="card" />
```

**Accessibility:** `accessibilityRole="progressbar"`, `accessibilityState={{ busy: true }}`. Reduced motion removes the shine and leaves a static block.

**Tests / Story / Spec:** [`skeleton.test.tsx`](../packages/ui-native/src/components/skeleton.test.tsx) · [`skeleton.stories.tsx`](../packages/ui-native/src/components/skeleton.stories.tsx) · [design.md Component 3](./design.md#component-3-badge--skeleton)

### Typography

**Source:** [`packages/ui-native/src/components/typography.tsx`](../packages/ui-native/src/components/typography.tsx)

**Import:** `import { Typography } from "@krew/ui-native"`

**API:** React Native `Text` with token font size, line height, letter spacing and font family. Accepts all `TextProps`.

| Prop        | Type / values                                                                                                                      | Default     |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `variant`   | `"display-28"` \| `"heading-20"` \| `"subhead-16"` \| `"body-14"` \| `"body-14-medium"` \| `"caption-12"` \| `"caption-12-medium"` | `"body-14"` |
| `color`     | `ColorName`                                                                                                                        | `"text"`    |
| `className` | `string`                                                                                                                           | —           |
| `style`     | `StyleProp<TextStyle>` (merged after the variant style)                                                                            | —           |

**Example:**

```tsx
<Typography variant="heading-20" accessibilityRole="header">
  Leave balance
</Typography>
<Typography variant="caption-12" color="text-muted">
  4 days left of 10
</Typography>
```

**Accessibility:** no role by default. Pass `accessibilityRole="header"` on screen and section titles.

**Tests / Story / Spec:** [`typography.test.tsx`](../packages/ui-native/src/components/typography.test.tsx) · [`typography.stories.tsx`](../packages/ui-native/src/foundations/typography.stories.tsx) · [design.md §3](./design.md#3-typography-hierarchy-font-outfit)
