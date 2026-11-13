# Components

Read this before you build any UI. It lists only components that exist in code. If what you need is not here, it does not exist yet: build it in `packages/ui` or `packages/ui-native`, never inside an app.

## Rules

- Use these components. Never re-implement one in an app.
- No raw `Text`, `Button`, `TouchableOpacity`, `TouchableHighlight` or `Pressable` from `react-native`, and no raw `<button>`, `<h1>`–`<h6>` or `<p>` on web, with or without a `className`. Use `Typography` and `Button`. Oxlint enforces this in every workspace, including `packages/ui`, `packages/ui-native`, their stories and tests, and `apps/storybook`. Only the files that wrap a raw element are exempt, each listed in `.oxlintrc.json`: `packages/ui/src/components/button/button.tsx`, and in `packages/ui-native/src/components/`: `typography.tsx`, `button.tsx`, `bottom-sheet.tsx`, `carousel.tsx`, `checkbox.tsx`, `chip.tsx`, `date-picker.tsx`, `image.tsx`, `input.tsx`, `radio-group.tsx`, `switch.tsx`, `time-picker.tsx`, `toast.tsx`.
- No `Alert` from `react-native` on mobile (use `Alert` from `@krew/ui-native`), and no `window.alert`, `window.confirm`, or `window.prompt` on web (use `Alert` from `@krew/ui`). Oxlint enforces this as an error across all workspaces.
- `Image` is the only way to render an image. Oxlint blocks `<img>`, `next/image`, `next/legacy/image`, `expo-image`, `Image` and `ImageBackground` from `react-native`, and `Animated.Image` / `Animated.createAnimatedComponent(Image)`. The exempt files are `packages/ui/src/components/image/image.tsx`, `packages/ui-native/src/components/image.tsx` and `apps/web/components/image.tsx`.
- In `apps/web`, import `Image` from `@/components/image` and `Avatar` / `AvatarGroup` from `@/components/avatar`. They render through `next/image`. Oxlint blocks importing these from `@krew/ui` anywhere else in `apps/web`.
- Tokens only: no hard-coded colors, sizes or fonts (`@krew/ui-shared/tokens`, [design.md](./design.md)).
- A new or changed component ships with its `.test.tsx`, its story and its section here, in the same PR. `bun run check:components-doc` fails when a component has no section, and when a web component or hook is missing its `.stories.tsx`, `.mdx` or `.test.tsx`. The pre-commit hook and CI both run it.

## At a glance

| Component       | Web `@krew/ui` | Native `@krew/ui-native` |
| :-------------- | :------------: | :----------------------: |
| Alert           |       ✓        |            ✓             |
| Avatar          |       ✓        |            ✓             |
| Badge           |       ✓        |            ✓             |
| BottomSheet     |                |            ✓             |
| Button          |       ✓        |            ✓             |
| Card            |       ✓        |            ✓             |
| Carousel        |                |            ✓             |
| Checkbox        |       ✓        |            ✓             |
| Chip            |                |            ✓             |
| CountryPicker   |       ✓        |            ✓             |
| DatePicker      |       ✓        |            ✓             |
| DocumentPicker  |       ✓        |                          |
| EmptyState      |       ✓        |            ✓             |
| Field           |       ✓        |            ✓             |
| Icon            |       ✓        |            ✓             |
| Image           |       ✓        |            ✓             |
| Input           |       ✓        |            ✓             |
| Menu            |                |            ✓             |
| Modal           |       ✓        |                          |
| NoInternetAlert |                |            ✓             |
| Notice          |       ✓        |            ✓             |
| Pagination      |       ✓        |                          |
| Popover         |       ✓        |                          |
| RadioGroup      |       ✓        |            ✓             |
| Search          |                |            ✓             |
| Select          |       ✓        |                          |
| Skeleton        |       ✓        |            ✓             |
| Switch          |       ✓        |            ✓             |
| Table           |       ✓        |                          |
| Tabs            |       ✓        |                          |
| Textarea        |       ✓        |                          |
| TimePicker      |       ✓        |            ✓             |
| Toast           |       ✓        |            ✓             |
| Typography      |       ✓        |            ✓             |

Import from specific component subpaths: `import { Button } from "@krew/ui/components/button"` or `import { Button } from "@krew/ui-native/components/button"`. Root imports from `@krew/ui` or `@krew/ui-native` are forbidden.

## Web — `@krew/ui`

The app imports `@krew/ui/globals.css` once.

Each component has its own folder, with everything about it next to its source. Storybook only renders these files.

```
packages/ui/src/components/button/
  button.tsx          # the component
  button.stories.tsx  # every story, each with a play() test
  button.mdx          # the Storybook docs page
  button.test.tsx     # unit tests
  index.ts            # re-export, so the import stays @krew/ui/components/button
```

Hooks follow the same pattern in `packages/ui/src/hooks/<name>/` (`use-x.ts`, `use-x.stories.tsx` with a demo component, `use-x.mdx`, `use-x.test.ts`) and import as `@krew/ui/hooks/<name>`. Illustration stories live in `src/illustration/`, and the brand and color foundations live in `src/styles/`. The icon and typography foundations are the stories of `Icon` and `Typography`.

### Alert

**Source:** [`packages/ui/src/components/alert/alert.tsx`](../packages/ui/src/components/alert/alert.tsx)

- `open` · `onOpenChange` · `brand` · `title` · `description` · `actions` (`children`, `variant`, `onPress`/`onClick`, `buttonProps`) · `dismissible` (default `true`)
- Renders as a centered `role="alertdialog"` modal (composing `Modal`). Traps focus and binds accessible labels to title and description.
- Action variants: `primary`, `secondary`, `destructive` (or `danger`), `ghost`.

### Avatar

**Source:** [`packages/ui/src/components/avatar/avatar.tsx`](../packages/ui/src/components/avatar/avatar.tsx)

- `src` · `name` (label and initials) · `size`: `xs` 24 | `sm` 32 | `md` 40 (default) | `lg` 64 · `fallback` · `decorative`
- Renders `Image`. The fallback (initials in `brand-text` on `brand-soft`, or a `User` icon with no name) shows at once and on error; the photo fades in over it. No skeleton, no status dot.
- `AvatarGroup`: `max` · `size` (applies to every avatar) · `label`. Overlaps by 8px with a `surface` ring, shows `+N` past `max`, and has one accessible name ("Approvers: Aarav Sharma, Priya Nair and 3 more").
- In `apps/web`, import from `@/components/avatar`.

### Badge

**Source:** [`packages/ui/src/components/badge/badge.tsx`](../packages/ui/src/components/badge/badge.tsx)

- Parts: `Badge.Dot`, `Badge.Label`, `Badge.Icon`
- `variant`: `success` | `warning` | `danger` | `info` | `neutral` (default `neutral`)

### Button

**Source:** [`packages/ui/src/components/button/button.tsx`](../packages/ui/src/components/button/button.tsx)

- No parts: put an `Icon` and text in `children`.
- `variant`: `primary` | `secondary` | `ghost` | `destructive` · `size`: `sm` | `md` | `lg` · `loading`
- `loading` disables the button but shows no spinner. An icon-only button needs `aria-label`.
- An action button's text is a verb from [docs/glossary.md](glossary.md), written `t("common.actions.<verb>")`, and it doesn't change while `loading`. The `krew/button-label` lint rule enforces this; a button with a non-`button` `role` or an `aria-current` / `aria-selected` / `aria-pressed` / `aria-checked` is exempt.

### Card

**Source:** [`packages/ui/src/components/card/card.tsx`](../packages/ui/src/components/card/card.tsx)

- Parts: `Card.Header`, `Card.Title`, `Card.Description`, `Card.Content`, `Card.Footer`
- `variant`: `base` | `highlight` · `padding`: `none` | `sm` | `md` | `lg`

### Checkbox

**Source:** [`packages/ui/src/components/checkbox/checkbox.tsx`](../packages/ui/src/components/checkbox/checkbox.tsx)

- Parts: `Checkbox.Indicator`, `Checkbox.Label`
- `checked` / `defaultChecked` / `onCheckedChange` · `indeterminate` · `disabled`

### CountryPicker

**Source:** [`packages/ui/src/components/country-picker/country-picker.tsx`](../packages/ui/src/components/country-picker/country-picker.tsx)

- Anatomy: Dropdown selector component rendering a trigger button (flag, name, dial code, and chevron) and an option list popup.
- Props: `value` / `defaultValue` (default `"IN"`) / `onValueChange` · `preferredCountries` (pinned to top, default `["IN"]`) · `allowedCountries` · `formatTrigger`: `full` (default) | `dial` | `name` · `renderTrigger` · `placeholder` · `disabled` · `invalid` · `required` · `className`
- Usage: Accessible country selector for phone authentication and regional forms. Pinned preferred countries appear first, followed by remaining nations sorted alphabetically. The trigger formats as full (`[Flag] [Name] ([Dial])`), compact dial (`[Flag] [Dial]`), name only, or custom layout via `renderTrigger`. All text renders with `Typography`. Automatically integrates with parent `Field`.
- Data sourced from `@krew/infra/phoneNumber` (9 supported nations: `IN`, `US`, `GB`, `CA`, `AU`, `DE`, `FR`, `SG`, `AE`).

### DatePicker

**Source:** [`packages/ui/src/components/date-picker/date-picker.tsx`](../packages/ui/src/components/date-picker/date-picker.tsx)

- `value` / `defaultValue` / `onValueChange` · `min` / `max` · `isDateDisabled` · `weekStartsOn` (`1` Monday, default; `0` Sunday) · `placeholder` · `disabled` · `invalid` · `title` (default "Date") · `today`
- Dates are plain `YYYY-MM-DD` strings with no time or timezone. Anything else throws.
- The field looks like `Input` with a `CalendarBlank` icon and opens an anchored `Popover` under the trigger (`showPlacement={false}`). Only **Save** commits; closing (Escape or outside click) discards the pick.
- Header dropdown `Select` menus provide fast Month and Year navigation while keeping the day grid visible at all times. Arrow buttons cycle through adjacent months. Swipe on touch, or use the ARIA grid keys: arrows, `Home`/`End`, `PageUp`/`PageDown`, `Enter`/`Space`.
- Inside a `Field` it takes the label, error and description. Outside one, pass `aria-label`.
- Date logic lives in `@krew/ui-shared/calendar`, shared with native.

### DocumentPicker

**Source:** [`packages/ui/src/components/document-picker/document-picker.tsx`](../packages/ui/src/components/document-picker/document-picker.tsx)

- Drag-and-drop file upload zone powered by `react-dropzone`.
- Props: `value` (string URL or base64 data URL) · `onChange` · `accept` (defaults to images) · `maxSize` (default 5MB) · `disabled` · `invalid` · `title` · `subtitle` · `className` · `onError`
- Previews the selected image with a remove action button, handles drag active / reject visual states, and connects with parent `Field`.

### EmptyState

**Source:** [`packages/ui/src/components/empty-state/empty-state.tsx`](../packages/ui/src/components/empty-state/empty-state.tsx)

- `media` (`EmptyStateMedia`: `"not-found"` | `"error"` | `"offline"` | `"empty"`) · `title` · `description` · `action` (`children`, `onClick`, `variant`, `loading`) · `variant` (`"card"` | `"transparent"`, default `"card"`)
- Renders animated SVG state illustrations (`NotFoundIllustration`, `ErrorIllustration`, `SignalHuntIllustration`, `KudosHeartIllustration`) mapped from the `media` preset.
- `variant="card"` wraps in `Card` with `py-10 border border-border bg-surface rounded-card items-center text-center`.
- `variant="transparent"` renders a borderless centered layout (`bg-transparent border-0 py-10`).
- Text renders with `Typography` and action button renders with `Button`.

### Field

**Source:** [`packages/ui/src/components/field/field.tsx`](../packages/ui/src/components/field/field.tsx)

- Wraps an `Input`, and links the label, description and error to it.
- Parts: `Field.Label`, `Field.Description`, `Field.Error`
- `invalid` · `disabled` · `readOnly` · `required` (`false` adds "(optional)")

### Icon

**Source:** [`packages/ui/src/components/icon/icon.tsx`](../packages/ui/src/components/icon/icon.tsx)

- `name`: an `IconName` key of `ICON_REGISTRY` · `size`: `sm` | `md` | `lg` | number · `color`
- Each name is also a part: `<Icon.Plus />`. Decorative unless you pass `aria-label`.

### Image

**Source:** [`packages/ui/src/components/image/image.tsx`](../packages/ui/src/components/image/image.tsx)

- `src` · `alt` (required; `""` is decorative) · a box: `width` + `height`, `aspectRatio` (optionally with `width`), or `fill` · `fit`: `cover` | `contain` · `radius`: `none` | `button` | `card` | `sheet` | `chip` · `priority`
- `placeholder` (default `Skeleton`; `null` for none) · `errorFallback`: a node or `({ retry }) => node` · `onLoad` · `onError`
- The image stays mounted while it loads and fades in over 150ms. A cached image starts loaded with no placeholder. An empty `src` shows the error view without a request.
- Lazy by default; `priority` loads eagerly with high fetch priority.
- `ImageProvider component={...}` swaps the rendered element. In `apps/web`, import `Image` from `@/components/image`, which renders through `next/image`.

### Input

**Source:** [`packages/ui/src/components/input/input.tsx`](../packages/ui/src/components/input/input.tsx)

- `Input` for a plain field wrapping `@base-ui/react/input`. `InputGroup` with `InputGroup.Prefix`, `InputGroup.Input`, `InputGroup.Suffix`, and `InputGroup.Counter` for adornments.
- `maxLength` · `showCount` (accessible live counter `current/max`) · `preventOverflow` (clamps typed input and clipboard paste) · `onMaxLengthExceeded` callback · `invalid` · `disabled` · `readOnly`. Outside a `Field`, give it an `aria-label`.

### InputOTP

**Source:** [`packages/ui/src/components/otp-input/otp-input.tsx`](../packages/ui/src/components/otp-input/otp-input.tsx)

- Primitives: `InputOTPGroup`, `InputOTPSlot`.
- `type`: `number` (numeric keyboard and validation, default) | `text` (alphanumeric keyboard and uppercase validation).
- `length` (defaults to child count or 6) · `value` / `defaultValue` · `onValueChange` · `onComplete` · `invalid` · `disabled` · `readOnly` · `autoFocus`.
- Built on `@base-ui/react`'s `OTPField`. Slots support arrow keys (`←`/`→`), backspace across empty slots, and clipboard paste.
- Error state triggers an accessible shake animation that honors `prefers-reduced-motion: reduce`.
- Responsive layout scales down smoothly on small screens down to 320px without overflow.

### Modal

**Source:** [`packages/ui/src/components/modal/modal.tsx`](../packages/ui/src/components/modal/modal.tsx)

- Parts: `Modal.Trigger`, `Modal.Backdrop`, `Modal.Content`, `Modal.Header`, `Modal.Title`, `Modal.Description`, `Modal.CloseButton`, `Modal.Body`, `Modal.Footer`
- `open` / `onOpenChange` · `dismissible` · `Modal.Trigger asChild` wraps a `Button`
- Always render a `Modal.Title`; it names the dialog.
- Below `sm`, `Modal.Content` opens as a bottom sheet: full width, pinned to the bottom with top corners rounded, a drag handle, and a slide-up open (a fade with reduced motion). Its height caps at 85% of the screen so `Modal.Body` scrolls, and it pads the bottom safe area when the page sets `viewport-fit=cover`. Dragging the handle down more than 120px, or flicking it, closes it, unless `dismissible={false}`. At `sm` and wider it is a centered dialog.
- Nest a `Modal` inside `Modal.Content` for a confirm step; its own `Modal.Backdrop` dims the parent. `Modal.Body` becomes focusable while its content overflows, so keyboard users can scroll it. Long unbroken text (emails, IDs) wraps inside the popup.
- Stories under `Components/Modal/*` cover nested, large data, recipes (form, unsaved-changes guard) and resilience cases, each with a mobile variant.

### Notice

**Source:** [`packages/ui/src/components/notice/notice.tsx`](../packages/ui/src/components/notice/notice.tsx)

- `variant`: `success` | `warning` | `danger` | `info` (required) · `title` · `description` (strings; at least one, a type error otherwise) · `icon` (default the variant icon, `false` hides it, a node replaces it) · `action` (any node, under the text) · `dismissible` + `onDismiss` (both or neither, a type error otherwise)
- Inline, non-blocking message next to its content. Use `Alert` to confirm, `Toast` for a passing message, `Badge` for a row status.
- Look: the variant's `status-*-bg` tint, `rounded-button`, 16px padding. The status color is only on the icon; title is `text`, description `text-muted` (`text` with no title). Same tokens and icons as `Badge` and `Toast`, from `@krew/ui-shared/notice`.
- Controlled: ✕ calls `onDismiss` and never hides the notice itself. ✕ is a 44×44 ghost `Button` labelled "Dismiss".
- Accessibility: `role="status"` for `success` / `info`, `role="alert"` for `warning` / `danger`, with the variant read as visually hidden text ("Warning: …"). The icon is `aria-hidden`. Never moves focus.

### Pagination

**Source:** [`packages/ui/src/components/pagination/pagination.tsx`](../packages/ui/src/components/pagination/pagination.tsx)

- Parts: `Pagination.Root` (or `Pagination`), `Pagination.Content`, `Pagination.Item`, `Pagination.Link`, `Pagination.Previous`, `Pagination.Next`, `Pagination.Ellipsis`, `Pagination.Info`
- Composes `Button` and `Typography` from `@krew/ui` for accessible, token-compliant navigation across paginated datasets and tables.
- `Pagination.Root` renders `<nav aria-label="Pagination">`.
- `Pagination.Link` highlights the active page with `aria-current="page"` and `variant="secondary"`.
- `Pagination.Previous` and `Pagination.Next` provide accessible chevron icon buttons.
- `Pagination.Info` renders concise range text ("Showing 1–10 of 48 items").
- Range calculation utility lives in `@krew/ui-shared/pagination`.

### Playground

**Source:** [`packages/ui/src/components/playground/playground.tsx`](../packages/ui/src/components/playground/playground.tsx)

- Pure layout canvas wrapper for web pages in Krew.
- Variants: `variant="framed"` (default; framed dashboard card with `rounded-2xl`, subtle border, and shadow) | `variant="flush"` (edge-to-edge canvas).
- Designed for composition: features, headers, and scrollable content are placed cleanly inside it without hardcoded wrapper restrictions.

### Popover

**Source:** [`packages/ui/src/components/popover/popover.tsx`](../packages/ui/src/components/popover/popover.tsx)

- Parts: `Popover.Root`, `Popover.Trigger`, `Popover.Portal`, `Popover.Positioner`, `Popover.Popup` (or `Popover.Content`), `Popover.Arrow`, `Popover.Title`, `Popover.Description`, `Popover.Close`, `Popover.CloseButton`, `Popover.Backdrop`
- Props: `open` / `defaultOpen` / `onOpenChange` · `dismissible` (default `true`) · `showPlacement` (default `true`) · `modal`: `boolean` | `'trap-focus'` (default `false`) · `side`: `top` | `bottom` (default) | `left` | `right` · `align`: `start` | `center` (default) | `end` · `sideOffset` (default 8) · `alignOffset` (default 0) · `collisionPadding` (default 12)
- Usage: Accessible, floating overlay anchored to a trigger element using `@base-ui/react/popover`. Automatically calculates positioning, boundary collisions, and auto-flipping. `Popover.Trigger asChild` wraps a `Button`.
- Focus & Accessibility: Renders accessible dialog semantics. When open, Escape key closes (unless `dismissible={false}`). Focus is restored to the trigger upon closing.
- Mobile: On mobile (`@krew/ui-native`), popovers and contextual menus use `BottomSheet` instead of a separate popover component.

### RadioGroup

**Source:** [`packages/ui/src/components/radio-group/radio-group.tsx`](../packages/ui/src/components/radio-group/radio-group.tsx)

- Parts: `RadioGroup.Item` (`value` required), `RadioGroup.Indicator`, `RadioGroup.Label`
- `value` / `defaultValue` / `onValueChange` · `orientation`: `vertical` | `horizontal`

### Select

**Source:** [`packages/ui/src/components/select/select.tsx`](../packages/ui/src/components/select/select.tsx)

- Anatomy: Two-part component composed of `Select` (trigger button and portaled popup container) and `SelectOption` (individual selectable item with value, label, and active checkmark indicator).
- Props: `value` / `defaultValue` / `onValueChange` · `open` / `defaultOpen` / `onOpenChange` · `placeholder` (default `"Select"`) · `disabled` · `invalid` · `required` · `renderValue` · `triggerClassName` · `popupClassName` · `aria-label`
- Usage: Dropdown selector with standard 48px trigger (`h-12`), floating collision-aware popup, and checkmark indicators. Full keyboard navigation: ArrowUp/ArrowDown, Enter/Space to select, Escape to close, Home/End, and character typeahead search. Automatically integrates with parent `Field` to inherit `controlId`, `invalid`, `disabled`, and `aria-describedby`. When used outside `Field`, provide an `aria-label`.

### Sidebar

**Source:** [`packages/ui/src/components/sidebar/sidebar.tsx`](../packages/ui/src/components/sidebar/sidebar.tsx)

- Parts: `SidebarProvider`, `Sidebar`, `Sidebar.Header`, `Sidebar.Brand`, `Sidebar.Nav`, `Sidebar.Item`, `Sidebar.Group`, `Sidebar.SubItem`, `Sidebar.Footer`, `Sidebar.Trigger`, `Sidebar.MobileTrigger`, `useSidebar`
- Responsive Modes: Desktop collapsible between expanded (`w-64`) and compact icon-rail (`w-16`) with tooltips. Mobile responsive via off-canvas slide-out drawer (`< md`) with backdrop overlay and dismissal on click, `Escape`, or route changes.
- Navigation Hierarchy: Supports top-level `Sidebar.Item` (icon, label, badge, active indicator) and collapsible nested disclosure trees via `Sidebar.Group` (`Title` → `Sub Title 1`, `Sub Title 2`).
- Brand & Footer: `Sidebar.Brand` accommodates logo and workspace subtitle; `Sidebar.Footer` provides a pinned bottom area for version tags (e.g. `v.1.1.1`) and system info.
- Keyboard Shortcut: `Cmd+B` / `Ctrl+B` toggles desktop sidebar collapse.

### Skeleton

**Source:** [`packages/ui/src/components/skeleton/skeleton.tsx`](../packages/ui/src/components/skeleton/skeleton.tsx)

- `variant`: `text` | `circular` | `rectangular` · `width` · `height` · `radius`: `card` | `button` | `chip` | `none`

### Switch

**Source:** [`packages/ui/src/components/switch/switch.tsx`](../packages/ui/src/components/switch/switch.tsx)

- `checked` / `defaultChecked` / `onCheckedChange` · `disabled` · `name` · `value`
- Standalone toggle built on `@base-ui/react/switch`. Labels and descriptions are composed using `Typography` or `Field`.

### TimePicker

**Source:** [`packages/ui/src/components/time-picker/time-picker.tsx`](../packages/ui/src/components/time-picker/time-picker.tsx)

- `value` / `defaultValue` / `onValueChange` · `minuteStep` (default 1; must divide 60) · `min` / `max` · `placeholder` · `disabled` · `invalid` · `title` (default "Time")
- Times are 24-hour `HH:mm` strings; the 12-hour wheels are only for display. Anything else throws, as does `min` after `max`. An empty field opens at 09:00 AM.
- The field looks like `Input` with a `Clock` icon and opens an anchored `Popover` under the trigger (`showPlacement={false}`). Only **Save** commits; closing (Escape or outside click) discards the pick.
- Three wheels: hour (12, 01–11) and minute loop, AM/PM doesn't. The columns are independent, so 59 → 00 doesn't change the hour. Mouse wheel and touch drag snap to one row; a flick carries on unless reduced motion is on. Tapping a row centers it.
- `min` / `max`: a row with no time inside the window is muted and struck through, and the wheels won't stop on it. A change that leaves the window (AM → PM) moves the time to the nearest edge.
- Each column is a `spinbutton` in a group named by `title`: arrows step, `PageUp`/`PageDown` jump 3 hours or 10 minutes, `Home`/`End`, digits type the value (`1` then `0` is 10), `a`/`p` set AM/PM, `Tab` moves between columns.
- Inside a `Field` it takes the label, error and description. Outside one, pass `aria-label`.
- Time logic lives in `@krew/ui-shared/time`, shared with native.

### Topbar

**Source:** [`packages/ui/src/components/topbar/topbar.tsx`](../packages/ui/src/components/topbar/topbar.tsx)

- Parts: `Topbar`, `Topbar.Left`, `Topbar.Right`
- Composition Header: Fixed height (`h-14 sm:h-16`) chrome with bottom border, housing navigation controls, actions, and composable user menus.
- Composable Slots: `Topbar.Left` houses branding or the mobile drawer trigger (`Sidebar.MobileTrigger`), while `Topbar.Right` accommodates notifications and user identity avatars.

### Toast

**Source:** [`packages/ui/src/components/toast/toast.tsx`](../packages/ui/src/components/toast/toast.tsx)

- `toast(title, options?)` · `toast.success` · `toast.info` · `toast.warning` · `toast.error` · `toast.loading` · `toast.dismiss(id?)`. Each call returns the toast `id`. Works outside React (a mutation's `onError`); calls made before `<Toaster />` mounts are buffered, and their timers start on mount.
- Options: `description` · `action` (`{ label, onClick }`) · `duration` (ms; `Infinity` keeps it) · `dismissible` (shows the "Dismiss" ✕) · `id` · `position`.
- `<Toaster position />`: `top-left` | `top-center` | `top-right` (default) | `bottom-left` | `bottom-center` | `bottom-right`. A per-call `position` wins for that toast. Each position has its own deck of at most 3; the oldest is dropped, not queued.
- In `apps/web`, render `<Toaster />` from `@krew/ui/components/toast` in a route group's layout, never the root layout. Import `toast` from the same path anywhere.
- Look: no toast-only colors. The toast sets the `inverse` class, a generated token scope in which every token takes the other theme's value. It is the dark-theme `bg` on a light page and the light-theme `bg` on a dark page, with `text`, `text-muted`, a `brand-text` action and a `border-border` edge from that same theme. Corners use `rounded-toast` (4px). It is 384px wide (`w-96`) and full width minus 16px gutters below `sm`. Variants change only the icon: `CheckCircle` in `status-approved`, `Info` in `status-upcoming`, `WarningCircle` in `status-pending`, `XCircle` in `status-rejected`. Neutral has no icon. Every pair passes AA in both themes (`contrast.test.ts`).
- Layout: 16px padding. `[icon] [title] [action] [✕]` start on the top row, and the title wraps cleanly onto the next line without truncation. The action and ✕ keep 44×44 targets through negative margins, so they don't stretch the row. The description sits directly under the title with no margin (as in Sonner), wraps to 2 lines, and is indented by the icon plus the gap.
- Deck (as in Base UI and Sonner): the newest toast is in front at the edge. Older ones sit behind it, peeking 12px each, scaled down 5% per step, clipped to the front toast's height, with their content hidden. Hovering or focusing the deck expands it into a list with an 8px gap. The layout math is `layoutDeck` in `@krew/ui-shared/toast`.
- Loading: `toast.loading(title)` shows a spinning `Loader` icon (static with reduced motion), has no ✕, and stays until replaced. Pass its `id` to `toast.success` or `toast.error`, and the same toast turns into the result with its icon and duration. See the `Loading` story.
- Duration: 4s; 6s with a description or an action; `error` and `Infinity` stay until dismissed and always show ✕. Hovering or focusing a deck pauses its timers.
- Repeats: every call adds a toast, so pressing a button three times shows three. Pass the same `id` to replace a toast (and restart its timer) instead.
- Action: runs once and closes the toast. It never runs after the toast closes on its own, so treat "not undone" as confirmed only once the toast is gone.
- Accessibility: `role="status"` (`role="alert"` for `error`), with the variant read as visually hidden text ("Success: …") and the description in the same announcement. Showing a toast never moves focus; `F6` focuses the newest toast, then `Tab` reaches the action and ✕. Reduced motion fades without sliding or scaling.
- Stacking: `z-60`, above `Modal` (`z-50`). Toasts stay across route changes inside the layout that renders the `Toaster`.
- Store, timers, ids and the deck layout live in `@krew/ui-shared/toast`, shared with native. `createToastStore(position, { maxVisible })` sets how many toasts a position shows (3 on web, 1 on native). No `toast.promise()` yet; a loading → done flow is two calls with the same `id`.

### Tooltip

**Source:** [`packages/ui/src/components/tooltip/tooltip.tsx`](../packages/ui/src/components/tooltip/tooltip.tsx)

- Parts: `Tooltip.Provider`, `Tooltip.Root`, `Tooltip.Trigger`, `Tooltip.Portal`, `Tooltip.Positioner`, `Tooltip.Popup` (or `Tooltip.Content`), `Tooltip.Arrow`, `Tooltip.Shortcut`
- Look: Aligns border radius with `Button` using `rounded-button`. Defaults to the same `inverse` token scope as `Toast` (`.inverse border border-border bg-bg text-text`), cleanly inverting tokens between light and dark themes.
- Props: `open` / `defaultOpen` / `onOpenChange` · `content` (shorthand text/node) · `shortcut` (e.g. `"⌘K"`) · `variant`: `"default"` (inverse theme, matching Toast) | `"surface"` (card-like) · `side`: `top` (default) | `bottom` | `left` | `right` · `align`: `start` | `center` (default) | `end` · `sideOffset` (default 6) · `alignOffset` (default 0) · `collisionPadding` (default 8) · `delay` (default 400ms) · `closeDelay` (default 100ms) · `showArrow` (default `true`)
- Usage: Floating advisory label anchored to interactive triggers using `@base-ui/react/tooltip`. Supports both a convenient single-wrapper syntax (`<Tooltip content="Archive" shortcut="⌘D"><Button ... /></Tooltip>`) and full compound composition.
- Delay Coordination: Wrap adjacent toolbar or rail items in `<Tooltip.Provider delay={400} timeout={300}>` to enable instant opening when jumping between adjacent triggers.
- Accessibility & WCAG 2.1: Automatically renders `role="tooltip"` and connects `aria-describedby`. Triggers on hover and focus. Dismisses on `Escape` without losing focus. Hoverable content complies with WCAG 1.4.13.
- Mobile: On native touch devices (`@krew/ui-native`), tooltips are avoided in favor of explicit visible labels or long-press contextual hints.

### DataTable

**Source:** [`packages/ui/src/components/data-table/data-table.tsx`](../packages/ui/src/components/data-table/data-table.tsx)

- High-level, responsive data table component for Web lists.
- Desktop view renders a structured tabular view with columns, widths, grow weights, and skeleton shimmer kinds.
- Mobile view (`max-sm:hidden` / `cardsBelow`) hides table headers and renders responsive row cards using `mobile: (row: T) => React.ReactNode`.
- Built-in `LoadMoreSentinel` for seamless mobile infinite scrolling.
- State handling: `status="loading" | "ready" | "error"`, `empty`, `error`, `skeletonRows`.

### Table

**Source:** [`packages/ui/src/components/table/table.tsx`](../packages/ui/src/components/table/table.tsx)

- Parts: `Table.Root` (or `Table`), `Table.Header`, `Table.Body`, `Table.Row`, `Table.Head`, `Table.Cell`, `Table.Empty`, `Table.Caption`
- `density`: `normal` (default; `py-3.5 px-4`, `text-body-14`) | `compact` (`py-2 px-4`, `text-caption-12`)
- `bordered`: `true` (default; wrapped in `rounded-card` with `border-border`) | `false`
- `align`: `left` (default) | `center` | `right` on `Table.Head` and `Table.Cell`
- Interactive rows support `selected` state (`data-selected="true"`) and subtle hover highlighting (`hover:bg-bg/40`).
- Responsive horizontal-scroll wrapper built into `Table.Root`. Full-width `Table.Empty` placeholder for empty states.

### Tabs

**Source:** [`packages/ui/src/components/tabs/tabs.tsx`](../packages/ui/src/components/tabs/tabs.tsx)

- Parts: `Tabs.Root`, `Tabs.List`, `Tabs.Tab` (or `Tabs.Trigger`), `Tabs.Panel` (or `Tabs.Content`), `Tabs.Indicator`
- `variant`: `line` (default) | `section` | `switcher` | `pills`
- `orientation`: `horizontal` (default) | `vertical`
- Powered by `@base-ui/react/tabs` headless primitives for accessibility (WAI-ARIA `tablist`, `tab`, `tabpanel`), keyboard arrows navigation, and focus management. Styled strictly with Krew Design System tokens.
- `line` renders an underline indicator (`border-brand`). `section` provides segmented section header tabs. `switcher` renders an elevated pill inside a muted container. `pills` renders independent rounded chip badges.

### Textarea

**Source:** [`packages/ui/src/components/textarea/textarea.tsx`](../packages/ui/src/components/textarea/textarea.tsx)

- Multi-line text field primitive wrapping `@base-ui/react/input` (`render={<textarea />}`).
- Adheres to design system tokens: min-height `100px` (`min-h-[100px]`), radius `12px` (`rounded-button`), padding `12px 16px` (`px-4 py-3`), surface background, and zero-layout-shift focus rings.
- `maxLength` · `showCount` (accessible live counter `current/max`) · `preventOverflow` (clamps typed input and clipboard paste) · `onMaxLengthExceeded` callback · `autoResize` · `resize` (`none` default | `vertical` | `horizontal` | `both`) · `invalid` · `disabled` · `readOnly` · `rows`.
- Integrates with `Field` context (`useField`) for accessible IDs, label, description, and error states.

### Typography

**Source:** [`packages/ui/src/components/typography/typography.tsx`](../packages/ui/src/components/typography/typography.tsx)

- `variant`: `display-28` | `heading-20` | `subhead-16` | `body-14` | `body-14-medium` | `caption-12` | `caption-12-medium` · `color` · `as`
- Headings render `h1`–`h3`. Set `as` to keep the page's heading order right, and `as="p"` for a large number that isn't a heading.
- Without `color`, the text takes its parent's color, so a label inside a `Button` or a link matches it. `body` sets `text` as the default.
- In MDX, put the text on the tag's line: `<Typography>Label</Typography>`. Text on its own line gets wrapped in a `<p>` that takes the docs text color.

### Web hooks

#### useField

**Source:** [`packages/ui/src/hooks/use-field/use-field.ts`](../packages/ui/src/hooks/use-field/use-field.ts)

- Returns the enclosing `Field`'s state and ids (`controlId`, `labelId`, `descriptionId`, `errorId`, `invalid`, `disabled`, `readOnly`, `required`), or `null` outside a `Field`.
- Use it to wire a custom control into a `Field`. `Input`, `Select`, `InputOTPGroup`, `DatePicker` and `TimePicker` already do. `@krew/ui/components/field` re-exports it.

#### useInputOTPGroup

**Source:** [`packages/ui/src/hooks/use-input-otp-group/use-input-otp-group.ts`](../packages/ui/src/hooks/use-input-otp-group/use-input-otp-group.ts)

- Returns the enclosing `InputOTPGroup`'s `invalid`, `disabled`, `readOnly`, `autoFocus` and `type`, or `null` outside one. `InputOTPSlot` reads it. `@krew/ui/components/otp-input` re-exports it.

## Native — `@krew/ui-native`

Styled with NativeWind `className`.

### Alert

**Source:** [`packages/ui-native/src/components/alert.tsx`](../packages/ui-native/src/components/alert.tsx)

- `open` · `onOpenChange` · `brand` · `title` · `description` · `actions` (`children`, `variant`, `onPress`, `buttonProps`) · `dismissible` (default `true`)
- Renders as a content-fitting bottom sheet (composing `BottomSheet`). Fires light/medium haptic feedback (`impactAsync`) when opening destructive alerts.
- Action variants: `primary`, `secondary`, `destructive` (or `danger`), `ghost`. Stacks in a row when ≤ 2 actions, or vertical column when > 2 actions.

### Avatar

**Source:** [`packages/ui-native/src/components/avatar.tsx`](../packages/ui-native/src/components/avatar.tsx)

- Same API as web, plus `recyclingKey` for `FlatList` rows. `src` also takes a bundled `require()` asset.
- `AvatarGroup` is one accessible element whose label names the people; the avatars inside are hidden from VoiceOver and TalkBack.

### Badge

**Source:** [`packages/ui-native/src/components/badge.tsx`](../packages/ui-native/src/components/badge.tsx)

- Shorthand `label` / `icon` / `dot`, or parts `Badge.Dot`, `Badge.Label`, `Badge.Icon` as **direct** children.
- `variant`: `success` | `warning` | `danger` | `info` | `neutral`

### BottomSheet

**Source:** [`packages/ui-native/src/components/bottom-sheet.tsx`](../packages/ui-native/src/components/bottom-sheet.tsx)

- Parts: `BottomSheet.Backdrop`, `BottomSheet.Handle`, `BottomSheet.Header`, `BottomSheet.Title`, `BottomSheet.CloseButton`, `BottomSheet.Body`, `BottomSheet.Footer`
- `open` (required) / `onOpenChange` · `snapPoints` · `dismissible`
- Without `snapPoints` the sheet opens at its content height and has no other snap point, so it never rests partly open; dragging it down closes it. For a content-fit sheet, put everything except `Header` and `Footer` inside `Body`, or it isn't counted in the height.
- A sheet opened while another is open stacks on top, and its backdrop dims the one below.
- `Backdrop`, `Handle`, `Header` and `Footer` must be direct children. Needs `GestureHandlerRootView` and `BottomSheetModalProvider` at the app root, which `apps/mobile/app/_layout.tsx` already provides.
- Keyboard: focusing an `Input` inside the sheet lifts the sheet and its `Footer` above the keyboard. Hiding the keyboard returns the sheet to its snap point, and dragging the sheet dismisses the keyboard first. The `ApplyLeaveForm` recipe story shows it.

### Button

**Source:** [`packages/ui-native/src/components/button.tsx`](../packages/ui-native/src/components/button.tsx)

- A string child is enough. Parts `Button.Icon` and `Button.Label` for an icon.
- `variant`: `primary` | `secondary` | `ghost` | `destructive` · `size`: `sm` | `md` | `lg` · `loading` (shows a spinner) · `onPress`
- Pass `accessibilityLabel` when the children are parts or the button is icon-only.
- `accessibilityRole` (`button` by default, or `tab` | `radio` | `checkbox` | `togglebutton` | `link`) and `accessibilityState` (`selected`, `checked`) for a button that selects or navigates instead of acting.
- An action button's text is a verb from [docs/glossary.md](glossary.md), written `t("common.actions.<verb>")`, and it doesn't change while `loading`. The `krew/button-label` lint rule enforces this; a button with a non-`button` role is exempt.

### Card

**Source:** [`packages/ui-native/src/components/card.tsx`](../packages/ui-native/src/components/card.tsx)

- Parts: `Card.Header`, `Card.Title`, `Card.Description`, `Card.Content`, `Card.Footer`
- `variant`: `base` | `highlight` · `padding`: `none` | `sm` | `md` | `lg`

### Carousel

**Source:** [`packages/ui-native/src/components/carousel.tsx`](../packages/ui-native/src/components/carousel.tsx)

- Parts: `Carousel.Track` (each child is one slide), `Carousel.Pagination`
- `autoPlayMs`; omit it for manual paging.

### Checkbox

**Source:** [`packages/ui-native/src/components/checkbox.tsx`](../packages/ui-native/src/components/checkbox.tsx)

- Parts: `Checkbox.Indicator`, `Checkbox.Label`
- `checked` / `defaultChecked` / `onCheckedChange` · `indeterminate` · `disabled`

### Chip

**Source:** [`packages/ui-native/src/components/chip.tsx`](../packages/ui-native/src/components/chip.tsx)

- Parts: `Chip.Label`, `Chip.Icon`, `Chip.CloseButton`
- `variant`: `filter` | `input` | `ghost` | `outline` · `size`: `sm` | `md` (default `md`)
- Props on root: `label` · `selected` · `icon` · `onPress` · `onRemove` · `removeAccessibilityLabel` · `disabled`
- Used for interactive selection pills, applied filter tags with dismiss buttons, and compact action chips.

### CountryPicker

**Source:** [`packages/ui-native/src/components/country-picker.tsx`](../packages/ui-native/src/components/country-picker.tsx)

- Compound parts: `CountryPicker.Trigger`, `CountryPicker.Content`, `CountryPicker.List`
- Context hook: `useCountryPicker`
- Props on root: `value` / `defaultValue` / `onValueChange` · `preferredCountries` · `disabled` · `onSearch`
- Opens a `BottomSheet` with a list of supported countries, each row displaying `[Flag] [Name] (RadioButton)` with 48px touch targets.
- Trigger renders `@krew/ui-native` `Button` (`variant="secondary"` by default) and accepts all `ButtonProps` to adapt to any form layout or custom styling.

### DatePicker

**Source:** [`packages/ui-native/src/components/date-picker.tsx`](../packages/ui-native/src/components/date-picker.tsx)

- Same API as web, with `accessibilityLabel` / `accessibilityHint` in place of `aria-label`. Opens a `BottomSheet`.
- A direct child of `Field`, like `Input`: `Field` passes the label, hint, `invalid` and `disabled`.
- Swipe the day grid left or right to change month; a vertical drag still moves the sheet. Each day is a button named with its full date ("Saturday, 7 December 2024, today, selected").

### DocumentPicker

**Source:** [`packages/ui/src/components/document-picker/document-picker.tsx`](../packages/ui/src/components/document-picker/document-picker.tsx)

- Drag-and-drop file upload zone powered by `react-dropzone`.
- Props: `value` (string URL or base64 data URL) · `onChange` · `accept` (defaults to images) · `maxSize` (default 5MB) · `disabled` · `invalid` · `title` · `subtitle` · `className` · `onError`
- Previews the selected image with a remove action button, handles drag active / reject visual states, and connects with parent `Field`.

### EmptyState

**Source:** [`packages/ui-native/src/components/empty-state.tsx`](../packages/ui-native/src/components/empty-state.tsx)

- `media` (`"not-found"` | `"error"` | `"offline"` | `"empty"` | `ReactNode`) · `title` · `description` · `action` (`children`, `onPress`, `variant`, `loading`) · `variant` (`"card"` | `"transparent"`, default `"card"`)
- Renders native animated SVG state illustrations mapped from `media` presets with `@krew/ui-native` `Typography` and `Button`.
- `variant="card"` wraps in `Card` with `py-10 border border-border bg-surface rounded-card items-center justify-center`.
- `variant="transparent"` renders borderless centered layout (`bg-transparent py-10 items-center justify-center`).

### Field

**Source:** [`packages/ui-native/src/components/field.tsx`](../packages/ui-native/src/components/field.tsx)

- Parts: `Field.Label`, `Field.Description`, `Field.Error`. They take **string** children only.
- The `Input` or `InputGroup` must be a direct child.
- `invalid` · `disabled` · `readOnly` · `required`

### Header

**Source:** [`packages/ui-native/src/components/header.tsx`](../packages/ui-native/src/components/header.tsx)

- Compound screen navigation bar: `Header`, `Header.BackButton`, `Header.Content`, `Header.Title`, `Header.Actions`, `Header.Action`.
- Fixed 52px content height with `topInset` safe-area support, `background`: `"surface"` (default with 1px `border-border`) or `"none"` (transparent).
- Composes design system primitives: `Button` for back/action buttons and `Typography` for titles.
- `Header.BackButton`: touch target $\ge 44 \times 44\text{ pt}$, defaults to `accessibilityLabel="Back"`.
- `Header.Title`: Geist semibold (`heading-20`) with truncation; `alignment`: `"left"` (default) or `"center"`; optional `subtitle` in `caption-12`.
- No search slot: a list screen renders `Search` in its body, below the header.
- `Header.Action`: action button with required `accessibilityLabel`, supporting icon names, custom elements, and notification `badge` dots/counts.

### Icon

**Source:** [`packages/ui-native/src/components/icon.tsx`](../packages/ui-native/src/components/icon.tsx)

- Same names and `size` as web; each name is also a part (`<Icon.Plus />`). `color` is a token name.
- No accessibility props: label the button or text around it.

### Image

**Source:** [`packages/ui-native/src/components/image.tsx`](../packages/ui-native/src/components/image.tsx)

- Same API as web, built on `expo-image` (memory and disk cache). `src` also takes a bundled `require()` asset. Pass `recyclingKey` in `FlatList` rows so a reused row never flashes the previous image.
- Fades in over 150ms, or at once with Reduce Motion. A uri that already loaded this session starts loaded with no placeholder; one cached on disk from an earlier launch shows the placeholder for about a frame.
- No viewport lazy loading in React Native: off-screen rows are handled by `FlatList` virtualization. `priority` raises the fetch priority from `low` to `high` for the visible hero.

### Input

**Source:** [`packages/ui-native/src/components/input.tsx`](../packages/ui-native/src/components/input.tsx)

- `Input`, or `InputGroup` with `InputGroup.Prefix`, `InputGroup.Input` and `InputGroup.Suffix`.
- `invalid` · `disabled` · `readOnly`. Outside a `Field`, pass `accessibilityLabel`.
- The focus border shows only with `forceFocused`.
- Inside a `BottomSheet` it renders gorhom's `BottomSheetTextInput`, so focusing it moves the sheet above the keyboard. Outside a sheet it is a plain `TextInput`. Use `Input` in sheets, never a raw `TextInput`.

### InputOTP

**Source:** [`packages/ui-native/src/components/otp-input.tsx`](../packages/ui-native/src/components/otp-input.tsx)

- Primitives: `InputOTPGroup`, `InputOTPSlot`. Built using own `Input` and `Button` components (no raw `TextInput` or `Pressable`).
- `type`: `number` (`number-pad` keyboard, default) | `text` (alphanumeric keyboard).
- `length` (defaults to child count or 6) · `value` / `defaultValue` · `onValueChange` · `onComplete` · `invalid` · `disabled` · `readOnly` · `autoFocus`.
- Hidden own `Input` receives SMS 1-tap autofill (`textContentType="oneTimeCode"`, `autoComplete="sms-otp"`). Tapping any `InputOTPSlot` focuses the input.
- Digits rendered in `Typography` (`heading-20`, `tabular-nums`).
- Error state triggers haptic feedback (`Haptics.notificationAsync`) and spring shake animation (respects `useReducedMotion()`).

### Menu

**Source:** [`packages/ui-native/src/components/menu.tsx`](../packages/ui-native/src/components/menu.tsx)

- Parts: `Menu.Trigger`, `Menu.Content`, `Menu.Item` (and `Menu.ItemLabel` / `Menu.Item.Label`), `Menu.Separator`, `Menu.Group`, `Menu.Label`.
- Anchors to a trigger element via `measureInWindow`, automatically calculating collision bounds and flipping between top/bottom placements.
- Smooth spring entrance transition (`springs.quick`) with opacity fade and anchored vertical translation; supports `useReducedMotion()`.
- `Menu.Item`: accepts `children: React.ReactNode` directly without conditional type sniffing, `icon`, `variant` (`default` | `destructive`), `trailing`, `disabled`, `closeOnPress` (default `true`), `onPress`. Text labels can be styled cleanly with `Menu.ItemLabel`. Destructive items trigger medium haptic feedback (`impactAsync`).
- Dismissible via full-screen backdrop tap or Android hardware back button.

### NoInternetAlert

**Source:** [`packages/ui-native/src/components/no-internet-alert.tsx`](../packages/ui-native/src/components/no-internet-alert.tsx)

- `open` · `onOpenChange` · `status` (`offline` | `reconnecting` | `online`, default `offline`) · `onRetry` · `title` (optional) · `description` (optional) · `retryLabel` (optional) · `dismissible` (default `true`)
- Content-fitting bottom sheet alert (composing `Alert`) displaying `NoInternetIllustration` in the brand slot. Shows default copy for offline state, and displays a loading spinner on the retry button while `status="reconnecting"`.

### Notice

**Source:** [`packages/ui-native/src/components/notice.tsx`](../packages/ui-native/src/components/notice.tsx)

- Same API and look as web, plus `style` and `testID` (default `notice`; the icon is `notice-icon`, ✕ is `notice-dismiss`).
- Accessibility: the root has the `alert` role for `warning` / `danger` and `summary` otherwise. The text is one accessible element labelled "Warning: title. description". `warning` and `danger` are also announced with `AccessibilityInfo.announceForAccessibility` when they appear or their text changes.

### RadioGroup

**Source:** [`packages/ui-native/src/components/radio-group.tsx`](../packages/ui-native/src/components/radio-group.tsx)

- Parts: `RadioGroup.Item` (`value` required), `RadioGroup.Indicator`, `RadioGroup.Label`
- `value` / `defaultValue` / `onValueChange` · `orientation`

### Search

**Source:** [`packages/ui-native/src/components/search.tsx`](../packages/ui-native/src/components/search.tsx)

- Pill-shaped (`rounded-chip`) `InputGroup` with a leading `Search` icon and 16pt text. A list screen renders it in its body, below the header, and owns the query.
- `value` · `onChangeText` · `onClear` · `clearLabel` (all required), plus every `InputGroup.Input` prop (`placeholder`, `accessibilityLabel`, `disabled`, ...).
- The ✕ clear button shows only while `value` is not empty and the field is enabled. Pass `clearLabel={t("common.search.clear")}`.
- Optional `resultsLabel` shows below the field while the query is not blank, announced politely to screen readers. Pass `t("common.search.resultsFor", { query })`.
- Placeholder: `t("common.search.placeholder", { resource: t("<namespace>.pluralName") })`, the same text for every list.
- `testID` (default `search`); the group is `<testID>-group`, the field `<testID>-input`, ✕ `<testID>-clear`, the results label `<testID>-results`.

### Skeleton

**Source:** [`packages/ui-native/src/components/skeleton.tsx`](../packages/ui-native/src/components/skeleton.tsx)

- `variant`: `text` | `circular` | `rectangular` · `width` · `height` · `radius`

### Switch

**Source:** [`packages/ui-native/src/components/switch.tsx`](../packages/ui-native/src/components/switch.tsx)

- `checked` / `defaultChecked` / `onCheckedChange` · `disabled` · `accessibilityLabel`
- Platform adaptive: native `UISwitch` on iOS; custom gesture-friendly pan/tap with spring animations and `expo-haptics` on Android.

### TabBar

**Source:** [`packages/ui-native/src/components/tab-bar.tsx`](../packages/ui-native/src/components/tab-bar.tsx)

- Presentational bottom tab bar for Android (`items` / `tabItems`, `activeKey`, `onSelect`, `onLongPress`, `bottomInset`).
- Conditionally renders only when `tabItems.length > 1` (returns `null` when `length <= 1`).
- Items provide `key`, `label`, `icon({ active, color })`, and optional `badge`.
- Centered floating pill bar with 1px border (`border-border`), no shadow, and safe area margin.
- Smooth sliding indicator pill with fluid spring physics (`springs.fluid`) tracking the active tab.
- Gesture-friendly touch feedback: responsive scale bounce (`springs.quick`) on `onPressIn`/`onPressOut`, `expo-haptics` impact (`Light` on tap, `Medium` on long press), and comfortable hit targets.
- Respects `useReducedMotion()` to snap active indicator immediately and avoid bounce when reduced motion is preferred.
- Each tab item has `accessibilityRole="tab"` with `accessibilityState={{ selected }}`.

### TimePicker

**Source:** [`packages/ui-native/src/components/time-picker.tsx`](../packages/ui-native/src/components/time-picker.tsx)

- `value` / `defaultValue` / `onValueChange` in 24-hour `HH:mm` · `minuteStep` (divides 60, default 1) · `min` / `max` · `placeholder` · `disabled` · `invalid` · `title` (default "Time") · `accessibilityLabel` / `accessibilityHint`. An invalid time, step or range throws.
- A direct child of `Field`, like `Input`: `Field` passes the label, hint, `invalid` and `disabled`. The field shows `09:30 AM`.
- Opens a `BottomSheet` with hour (12–11), minute and AM/PM wheels. The centred row is the selection; hour and minute loop, AM/PM stops at its ends. Tap a row to scroll it to the centre. Only Save commits; closing discards.
- A vertical drag on a wheel turns the wheel; a drag anywhere else moves the sheet. With Reduce Motion the wheel snaps without momentum.
- Times outside `min`/`max` are muted and struck through, and the wheels settle on the nearest time inside. The sheet opens at the value, or 09:00, snapped to the step and the range.
- Each wheel is one adjustable element ("Hour", "Minute", "AM or PM") read as "9 hours", "30 minutes", "PM"; a screen reader swipes up or down to step it.

### Toast

**Source:** [`packages/ui-native/src/components/toast.tsx`](../packages/ui-native/src/components/toast.tsx)

- Same API as web: `toast`, `toast.success`, `toast.info`, `toast.warning`, `toast.error`, `toast.loading`, `toast.dismiss(id?)`, with the same options and the same store (`@krew/ui-shared/toast`). It works outside React, and calls made before the `Toaster` mounts are buffered.
- `<Toaster position insets />`: `position` is `top` | `bottom` (default), always horizontally centered, so `"top-right"` is a type error. `insets` (`{ top, bottom }`) keeps toasts clear of the notch and the home indicator.
- Mounted once in `apps/mobile/app/_layout.tsx`, last inside `GestureHandlerRootView` and after `BottomSheetModalProvider`, with `useSafeAreaInsets()`. It draws above open bottom sheets. A native-stack modal (`presentation: "modal"` or `formSheet`) draws over the JS root and covers it. Stories don't mount their own `Toaster`; they use this one.
- Never blocks the screen: the full-screen layer and each stack use `pointerEvents="box-none"`, and no `Modal` or portal is involved. Only the toast card takes touches, so tabs, cards and buttons behind it and beside it stay tappable. Check it on a device with the `BehindStaysTappable` story.
- Bottom toasts sit above the keyboard while it is open.
- Look: the same inversion as web, using only existing tokens. The card uses the other theme's `bg`, `border`, `text`, `text-muted`, `brand-text` and status colors as inline values. The text is a raw `Text` with the `body-14` and `body-14-medium` token font styles, because `Typography`'s theme color class beats an inline color on a device. The toast layer sits above every view (`zIndex` and Android `elevation`). It is full width minus 16px gutters, with `rounded-toast` (4px) corners. The icons are the same as web, drawn from `ICON_REGISTRY` with the inverted color.
- Loading: `toast.loading` shows an `ActivityIndicator` in the inverted muted color and marks the toast busy for screen readers. Replace it with the same `id`, as on web.
- One at a time, unlike web: the native store uses `maxVisible: 1`, so each new toast replaces the one at that position. The old one fades out in place while the new one comes in. Phones don't have room for a stack.
- Gestures: swipe toward the edge (down for `bottom`, up for `top`) or sideways to dismiss. A short drag springs back.
- Action and ✕ are ghost `Button`s with an inverted `Text` or icon as their child and a transparent pressed background, so they keep `Button`'s 44×44 target and press feedback. `toast.tsx` is exempt only for the raw `Text`, because `Typography`'s theme color class beats an inline color on a device. Both are 44×44 targets.
- Accessibility: each toast is announced once with `AccessibilityInfo.announceForAccessibility` ("Success: title. description"), including when the same `id` replaces it. No live region is used, so Android doesn't read it twice. `error` has the `alert` role. The summary has a Dismiss accessibility action and responds to the iOS escape gesture, so screen reader users can close any toast. With a screen reader on, every duration doubles (`durationScale`). Reduced motion turns off the slide and scale and keeps the fade.

### Typography

**Source:** [`packages/ui-native/src/components/typography.tsx`](../packages/ui-native/src/components/typography.tsx)

- Same `variant`s as web · `color`
- No role by default: pass `accessibilityRole="header"` on titles.

## System-state illustrations

Animated art for network errors, empty lists, not-found and app updates, led by the krew mark or wordmark (no characters). Each one is decorative (hidden from screen readers), fills its parent's width at 4:3, and takes a `className` to size it. Put the heading, body and buttons next to it with `Typography` and `Button`; the art carries no text.

Geometry, timing and keyframes live once in [`packages/ui-shared/state-illustration`](../packages/ui-shared/state-illustration/scenes.ts). Web turns them into CSS keyframes and mobile into `Animated` layers, so both platforms move the same way. Reduced motion shows each illustration at rest. The mark colors come from `krewMark` in `@krew/ui-shared/tokens`.

| Illustration                  | State      | Web | Native | Props                                           |
| :---------------------------- | :--------- | :-: | :----: | :---------------------------------------------- |
| `SignalHuntIllustration`      | Network    |  ✓  |   ✓    | `status`: `offline` · `reconnecting` · `online` |
| `UnpluggedDotIllustration`    | Network    |  ✓  |   ✓    | `status`                                        |
| `RadarIllustration`           | Network    |  ✓  |   ✓    | `status`                                        |
| `KudosHeartIllustration`      | Empty      |  ✓  |   ✓    |                                                 |
| `NotFoundIllustration`        | Not found  |  ✓  |        |                                                 |
| `ErrorIllustration`           | Error      |  ✓  |        |                                                 |
| `FourOhFourIllustration`      | Not found  |  ✓  |   ✓    |                                                 |
| `FallenDotIllustration`       | Not found  |  ✓  |   ✓    |                                                 |
| `WanderingPeriodIllustration` | Not found  |  ✓  |   ✓    |                                                 |
| `RingFillIllustration`        | App update |     |   ✓    | `progress` (0–1; leave unset while idle)        |
| `ForcedUpdateIllustration`    | App update |     |   ✓    |                                                 |
| `LocationIllustration`        | Location   |     |   ✓    |                                                 |

- Network art: pass `status="reconnecting"` while a retry is in flight (the search speeds up) and `"online"` when it succeeds (the dot turns green and settles).
- `RingFillIllustration`: a short arc circles the ring until `progress` is set, then the ring tracks it and a check pops at `1`.
- `LocationIllustration`: static (no animation), a folded map with a pin and a warning badge. Use it wherever location permission or location services are missing, as in `LocationPermissionSheet` in `apps/mobile/features/permissions`.
- Where each one goes: a full screen or page (`SignalHunt`, `FourOhFour`, `WanderingPeriod`), inside a `Card` (`UnpluggedDot`, `KudosHeart`), or in a `Modal` on web and a `BottomSheet` on mobile (`Radar`, `FallenDot`, `RingFill`, `ForcedUpdate`). Make the forced-update sheet `dismissible={false}` with no handle.
- Stories: `Illustrations/System states` shows each one alone; `Illustrations/System states/Recipes` shows it in its screen, card, dialog or sheet.

**Sources:** [`packages/ui/src/illustration`](../packages/ui/src/illustration/index.ts) · [`packages/ui-native/src/illustration`](../packages/ui-native/src/illustration/index.ts)
