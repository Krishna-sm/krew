# Design System

> **Krew** mobile design system: tokens, components and motion.
> **Target:** React Native / Expo (375 × 812 pt base) and the admin web (same tokens).
> **Philosophy:** Modern, calm, minimal. Subtle 1px borders over heavy shadows. Bento-style home.
> Screen layouts are designed per feature, in Figma, using only these tokens and components.

---

## 1. Color Palette Tokens (Figma Variables)

All tokens are defined as dual-mode variables (Mode 1: `Light`, Mode 2: `Dark`).
Values are defined in [`packages/ui-shared/src/tokens/tokens.ts`](../packages/ui-shared/src/tokens/tokens.ts).

### 1.1 Brand Tokens

| Variable Name        | Figma / Code Role                                                                                  |
| :------------------- | :------------------------------------------------------------------------------------------------- |
| `color/brand`        | **Non-text only:** progress rings/bars, active icon accents, focus borders, calendar "present" dot |
| `color/brand-text`   | **Text only:** links, "Edit", "Review All →", brand-colored labels                                 |
| `color/brand-strong` | Primary action buttons, active navigation pill background                                          |
| `color/brand-soft`   | Highlight card surfaces, active state card containers                                              |

> **Rule:** `color/brand` is only 3.41:1 on white — fine for icons and fills (needs 3:1), **not** for text (needs 4.5:1). Any green text uses `color/brand-text`.

---

### 1.2 Neutral Tokens

| Variable Name      | Figma / Code Role                                      |
| :----------------- | :----------------------------------------------------- |
| `color/bg`         | Root canvas / screen background                        |
| `color/surface`    | Card containers, bottom sheets, navigation dock        |
| `color/text`       | Primary titles, metric numbers, active tab text        |
| `color/text-muted` | Subtitles, helper text, timestamps, inactive tab icons |
| `color/border`     | Crisp 1px container dividers, input outlines           |

---

### 1.3 Accent Colors (Icon / Text / Soft Surface)

Four accent hues, not tied to any feature: pick one per module or category and use its three tokens together.

| Token               | Role                                                                               |
| :------------------ | :--------------------------------------------------------------------------------- |
| `accent-<hue>`      | **Non-text only:** icons, rings, dots (≥ 3:1 on its soft tint)                     |
| `accent-<hue>-text` | **Text only:** labels, initials, numbers (≥ 4.5:1 on its soft tint and on surface) |
| `accent-<hue>-soft` | Icon containers, avatar circles, tinted cards                                      |

| Hue        | Used by today | Icon on soft (L / D) | Text on soft (L / D) |
| :--------- | :------------ | :------------------- | :------------------- |
| **blue**   | Attendance    | 4.08 / 5.47          | 5.43 / 5.47          |
| **orange** | Leave         | 3.06 / 7.72          | 4.92 / 7.72          |
| **violet** | Feedback      | 4.12 / 5.08          | 5.38 / 5.08          |
| **pink**   | Kudos         | 3.46 / 5.71          | 5.25 / 5.71          |

> **Rule:** like `color/brand`, an accent solid is too light for text in light mode. Any accent-colored text uses `accent-<hue>-text`. In dark mode the text token equals the solid.

**Leave-type rings** (leave balance tiles) all use the **orange** accent (Leave). The type is told apart by its label and icon (Casual `Coffee`, Sick `FirstAid`, Earned `AirplaneTilt`, Comp-off `ArrowsClockwise`), not by a different ring color — so no leave type borrows the blue accent or the brand green.

---

### 1.4 Status Tokens (Foreground / Background Tint)

Used in status chips, notification tags, and calendar activity indicators. Chip text is 12px, so every foreground must reach **4.5:1 on its own tint** (not just on white).

| Status Tag   | Foreground Token  | Soft Tint Token      | Contrast (L / D) | Target Ratio   |
| :----------- | :---------------- | :------------------- | :--------------- | :------------- |
| **Approved** | `status-approved` | `status-approved-bg` | 4.80 / 7.17      | ≥ 4.5:1 (Pass) |
| **Pending**  | `status-pending`  | `status-pending-bg`  | 4.51 / 6.98      | ≥ 4.5:1 (Pass) |
| **Rejected** | `status-rejected` | `status-rejected-bg` | 5.30 / 5.89      | ≥ 4.5:1 (Pass) |
| **Upcoming** | `status-upcoming` | `status-upcoming-bg` | 5.49 / 5.99      | ≥ 4.5:1 (Pass) |
| **Half-Day** | `status-half-day` | `status-half-day-bg` | 5.98 / 5.94      | ≥ 4.5:1 (Pass) |
| **Late**     | `status-late`     | `status-late-bg`     | 4.52 / 6.97      | ≥ 4.5:1 (Pass) |
| **Absent**   | `status-absent`   | `status-absent-bg`   | 5.30 / 5.94      | ≥ 4.5:1 (Pass) |
| **Holiday**  | `status-holiday`  | `status-holiday-bg`  | 6.87 / 6.20      | ≥ 4.5:1 (Pass) |

**Calendar dots** (5px, non-text) use the Light/Dark foreground of the same status. "Present" uses `color/brand`.

> Pending (4.51) and Late (4.52) sit right at the AA line. Do not lighten them further, and keep chip text at weight 500.

---

## 2. Accessibility & WCAG Contrast Verification

Every text and interactive color pair is checked against **WCAG 2.1 Level AA** (4.5:1 normal text, 3:1 large text and non-text UI) in [`packages/ui-shared/src/tokens/contrast.test.ts`](../packages/ui-shared/src/tokens/contrast.test.ts). Ratios below are computed with the WCAG relative-luminance formula, not estimated.

| Element Pair                             | Foreground Token   | Background Token     | Contrast Ratio | Compliance Level                   |
| :--------------------------------------- | :----------------- | :------------------- | :------------- | :--------------------------------- |
| **Body text on surface (Light)**         | `color/text`       | `color/surface`      | **17.74:1**    | AAA                                |
| **Muted text on surface (Light)**        | `color/text-muted` | `color/surface`      | **7.56:1**     | AAA                                |
| **Muted text on bg (Light)**             | `color/text-muted` | `color/bg`           | **7.09:1**     | AAA                                |
| **Primary button text (Light)**          | `color/surface`    | `color/brand-strong` | **7.98:1**     | AAA                                |
| **Brand-text link on surface (Light)**   | `color/brand-text` | `color/surface`      | **5.36:1**     | AA                                 |
| **Brand-text on brand-soft (Light)**     | `color/brand-text` | `color/brand-soft`   | **4.80:1**     | AA                                 |
| **Brand fill / icon on surface (Light)** | `color/brand`      | `color/surface`      | **3.41:1**     | AA non-text only — ❌ not for text |
| **Body text on surface (Dark)**          | `color/text`       | `color/surface`      | **15.67:1**    | AAA                                |
| **Muted text on surface (Dark)**         | `color/text-muted` | `color/surface`      | **6.79:1**     | AA                                 |
| **Muted text on brand-soft (Dark)**      | `color/text-muted` | `color/brand-soft`   | **6.07:1**     | AA                                 |
| **Primary button text (Dark)**           | `color/bg`         | `color/brand-strong` | **6.97:1**     | AA                                 |
| **Brand link on surface (Dark)**         | `color/brand-text` | `color/surface`      | **8.03:1**     | AAA                                |

Status chip and module icon ratios are listed in their own tables above (§1.3, §1.4).

### 2.1 Multi-Theme Personalization & Contrast Gate

Every color theme extends the base contract (`createDefaultTheme` / `themeFactory.extend`) in `@krew/ui-shared/themes` (`packages/ui-shared/src/themes/`) and overrides only the semantic tokens it changes while inheriting neutral/status fallbacks.

- **Built-in presets (`THEME_REGISTRY`):**
  - `krew-green` (**Emerald**, default)
  - `indigo` (**Indigo**) — `#4f46e5` (Light) / `#818cf8` (Dark)
  - `goibibo` (**Goibibo**) — `#e25500` (Light) / `#ff8a4c` (Dark)
  - `airbnb` (**Airbnb**) — `#d91b42` (Light) / `#ff5a76` (Dark)
  - `ocean` (**Ocean**) — `#0284c7` (Light) / `#38bdf8` (Dark)
  - `violet` (**Violet**) — `#7c3aed` (Light) / `#a78bfa` (Dark)
- **Runtime custom theme (`"Create own theme"`):** `createCustomThemeFromRgb(rgb)` derives contrast-safe `brand`, `brand-text`, `brand-strong`, and `brand-soft` pairs in both Light and Dark modes from any user-picked or generated RGB input (`generateRgbFromPreference` with `balanced`, `warm`, `cool`, and `vibrant` tones).
- **Web & Native delivery:** `packages/ui-shared/src/tokens/generate.ts` (`bun run --cwd packages/ui-shared generate:tokens`) emits `html[data-theme="<id>"]` CSS custom property blocks in `@krew/ui/tokens.css`, while `@krew/ui-native/theme` (`MobileThemeProvider`) applies `toNativeRgbVarMap(theme, mode)` to NativeWind variables and JS hooks (`useTheme`, `useThemeColors`) alongside full-screen preview confirmation (`ThemePreviewModal` / `ThemePreviewSheet`) before switching.
- **Automated contrast & token checks:** All registered themes and generated custom RGB edge cases (pure black, white, saturated primaries) are verified for WCAG 2.1 AA text/button contrast and CSS-token sync in `@krew/ui-shared` tests (`bun run --cwd packages/ui-shared test`).

---

## 3. Typography Hierarchy (Font: _Geist_)

Google Font: **Geist**  
Headings use `FontWeight: 500` or `600` (Medium/SemiBold).  
Body copy uses `FontWeight: 400` (Regular).

```
Display 28    AaBbCc (600)  09:14:32 AM / 4.4 hrs
Heading 20    AaBbCc (600)  My Space / Apply Leave
Subhead 16    AaBbCc (500)  Casual Leave / Submit Request
Body 14       AaBbCc (400)  Please regularize my check-in time...
Caption 12    AaBbCc (400)  Mon, Oct 26 • Approved
```

### Scale Specifications

React Native notes:

- **Custom fonts ignore `fontWeight` on Android.** Each weight is its own family (bundled in `apps/mobile/assets/fonts`, from `@expo-google-fonts/geist`): `Geist_400Regular`, `Geist_500Medium`, `Geist_600SemiBold`. Set `fontFamily`, never `fontWeight`.
- **`letterSpacing` is in points, not `em`.** Values below are pre-converted (`em × fontSize`).

| Token Name               | Size   | Line Height | Weight         | Letter Spacing (Figma) | React Native Equivalent                                                                   |
| :----------------------- | :----- | :---------- | :------------- | :--------------------- | :---------------------------------------------------------------------------------------- |
| `type/display-28`        | `28px` | `36px`      | 600 (SemiBold) | `-2%`                  | `{ fontFamily: 'Geist_600SemiBold', fontSize: 28, lineHeight: 36, letterSpacing: -0.56 }` |
| `type/heading-20`        | `20px` | `28px`      | 600 (SemiBold) | `-1%`                  | `{ fontFamily: 'Geist_600SemiBold', fontSize: 20, lineHeight: 28, letterSpacing: -0.2 }`  |
| `type/subhead-16`        | `16px` | `24px`      | 500 (Medium)   | `0%`                   | `{ fontFamily: 'Geist_500Medium', fontSize: 16, lineHeight: 24 }`                         |
| `type/body-14`           | `14px` | `20px`      | 400 (Regular)  | `0%`                   | `{ fontFamily: 'Geist_400Regular', fontSize: 14, lineHeight: 20 }`                        |
| `type/body-14-medium`    | `14px` | `20px`      | 500 (Medium)   | `0%`                   | `{ fontFamily: 'Geist_500Medium', fontSize: 14, lineHeight: 20 }`                         |
| `type/caption-12`        | `12px` | `16px`      | 400 (Regular)  | `+1%`                  | `{ fontFamily: 'Geist_400Regular', fontSize: 12, lineHeight: 16, letterSpacing: 0.12 }`   |
| `type/caption-12-medium` | `12px` | `16px`      | 500 (Medium)   | `+1%`                  | `{ fontFamily: 'Geist_500Medium', fontSize: 12, lineHeight: 16, letterSpacing: 0.12 }`    |

---

## 4. Radii, Spacing & Elevation

### 4.1 Corner Radius Tokens

- `radius/chip`: `9999px` (Full pill shape for status badges and filter tags)
- `radius/button`: `12px` (Buttons, segmented slider containers, form inputs)
- `radius/card`: `16px` (Bento cards, punch hero card, approval list items)
- `radius/sheet`: `24px` (Bottom sheets top-left and top-right corners)

---

### 4.2 Spacing Scale (8pt Grid Alignment)

- `space/4`: `4px` (Tight padding inside chips, dot gaps)
- `space/8`: `8px` (Icon to label spacing, inner badge padding)
- `space/12`: `12px` (Input field vertical padding, small card gap)
- `space/16`: `16px` (Standard screen horizontal padding, card content padding)
- `space/20`: `20px` (Hero punch card padding, section gap)
- `space/24`: `24px` (Distance between major bento groups)
- `space/32`: `32px` (Bottom clearance for floating dock navigation)

---

### 4.3 Elevation & Surface Strategy

- **Strict Rule:** Always prefer subtle borders (`1px solid border`) over shadows on screen surfaces.
- **Shadows:** Reserved strictly for floating elements:
  - **Floating Pill Bottom Nav:** `shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 8`
  - **Bottom Sheet Container:** `shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 24, elevation: 16`
  - **Floating Action Button (FAB):** `shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6`

---

## 5. Iconography System

- **Icon Set:** Phosphor Icons.
- **Weight Convention:**
  - Default / Inactive state: **Light** weight (`1.5px` stroke).
  - Selected / Active state: **Fill** weight (solid silhouette).
- **Icon Sizing:**
  - `icon/sm`: `20 × 20 pt` (Inline with body text, inside chips)
  - `icon/md`: `22 × 22 pt` (Card header icons, section titles)
  - `icon/lg`: `24 × 24 pt` (Floating pill navigation, action triggers)
- **Icon Containers:**
  - Soft-tinted circle or rounded square (`radius: 12px`).
  - Inset padding: `10px` or `12px`.
  - Background is the soft tint of the icon's accent (e.g., `accent-blue-soft` behind an `accent-blue` attendance icon).

---

## 6. Components

Every component has variants and states (Default, Pressed, Disabled, Loading) in Light and Dark, built with Figma Auto Layout.

What is built in code, on which platform, and how to use it: [components.md](./components.md).

### Component 1: Button

- **Figma Naming:** `Button / [Variant] / [Size] / [State]`
- **Properties:**
  - `variant`: `Primary` | `Secondary` | `Ghost` | `Destructive`
  - `size`: `sm` (h36, padding: 8px 14px), `md` (h44, padding: 10px 18px), `lg` (h52, padding: 14px 24px)
  - `icon`: `None` | `Left` | `Right` (Icon size: 20px)
  - `state`: `Default` | `Pressed` | `Disabled` | `Loading`
- **Style Specs:**
  - **Primary:** Background `color/brand-strong`, Text `color/surface` (Light) / `color/bg` (Dark), `radius: 12px`.
  - **Secondary:** Background `color/surface`, 1px border `color/border`, Text `color/text`.
  - **Ghost:** Background transparent, Text `color/brand-text`.
  - **Destructive:** Background `status-rejected-bg`, Text `status-rejected` (5.30 / 5.89).

  - **Pressed State:** `opacity: 0.85`, scale down to `0.98`.
  - **Disabled State:** Background `color/border`, Text `color/text-muted`, `opacity: 0.5`.
  - **Loading State:** Text hidden, center animated `ActivityIndicator`.

---

### Component 2: Swipe-to-Confirm Button ("Swipe to check in")

- **Dimensions:** Width `100%`, Height `56px`, `radius: 9999px`.
- **Track:** Background `color/brand-soft` with 1px border `color/brand`.
  - Center Track Label: _"Swipe to check in"_ in `color/text-muted` (Font: Body 14-Medium).
- **Thumb Knob:** Circular knob `48px × 48px`, `radius: 9999px`, Background `color/brand-strong`.
  - Icon: Phosphor `CaretDoubleRight` (White, 22px).
- **States:**
  - **Idle:** Thumb positioned at `4px` left inset.
  - **Dragging:** Track fills from left with dynamic `color/brand` tint. Label fades out as thumb travels right.
  - **Done (Confirmed):** Thumb snaps to right end, turns into `CheckCircle` icon. Track stays `color/brand-soft` (the drag fill fades out) and the label becomes _"Checked in at 09:14 AM"_ in `color/text`.

---

### Component 3: Badge & Skeleton

- **Badge (Status & Indicator Badge)**
  - Unified primitive for status indicators and metadata tags (preferred over fragmented chips/badges).
  - Dimensions: Height `24px`, Radius `9999px` (`radius/chip`), Padding `2px 8px`.
  - Typography: `type/caption-12-medium`.
  - Semantic Variants (strictly mapped to existing tokens without adding new colors):
    - `success` → `status-approved-bg` (soft bg) + `status-approved` (text/dot)
    - `warning` → `status-pending-bg` (soft bg) + `status-pending` (text/dot)
    - `danger` → `status-rejected-bg` (soft bg) + `status-rejected` (text/dot)
    - `info` → `status-upcoming-bg` (soft bg) + `status-upcoming` (text/dot)
    - `neutral` → `status-holiday-bg` (soft bg) + `status-holiday` (text/dot)
    - Also supports direct status tokens: `half-day`, `late`, `absent`.
  - Zero hardcoded colors. Never uses `color/brand` on light badges to preserve 4.5:1 WCAG AA contrast.
  - Subcomponents: `<Badge>`, `<Badge.Dot>`, `<Badge.Label>`, `<Badge.Icon>`.

- **Notice (Inline Status Message)**
  - Non-blocking message that stays next to its content (a form, a section, a page). Not a confirmation (`Alert`) and not transient (`Toast`).
  - Container: radius `12px` (`radius/button`), padding `16px`, `12px` gap between icon and text. No border, no shadow.
  - Variants reuse the §1.4 status pairs, the tint as background and the foreground only on the 20px icon: `success` → `status-approved`, `warning` → `status-pending`, `danger` → `status-rejected`, `info` → `status-upcoming`. Icons match Toast: `CheckCircle`, `WarningCircle`, `XCircle`, `Info`.
  - Title `type/body-14-medium` in `color/text`; description `type/body-14` in `color/text-muted` (or `color/text` when there is no title). `text` and `text-muted` pass 4.5:1 on every tint in both themes (lowest: 5.90).
  - Optional action below the text and a 44×44 ghost dismiss button at the end.

- **Skeleton (Animated Shimmer Loader)**
  - Continuous animated shimmer loading placeholder (`1500ms` cycle).
  - Colors: strictly `color/border` base with shimmer gradient transitioning towards `color/bg` (Light) or `color/surface` (Dark). Zero custom/hardcoded colors.
  - Variants: `text` (height 14px/20px, radius 4px), `circular` (avatars, radius 9999px), `rectangular` (cards, tiles, radius 12px or 16px).
  - Respects OS "Reduce Motion" setting: falls back to subtle static placeholder or 150ms fade (no continuous shimmer).

---

### Component 4: Segmented Control

- **Dimensions:** Height `40px`, Padding `3px`, Radius `12px`.
- **Outer Container:** Background `color/bg` with 1px border `color/border`.
- **Active Sliding Pill:** Background `color/surface`, `radius: 10px`, subtle shadow (`0 1px 3px rgba(0,0,0,0.06)`).
- **Use Cases:**
  - _Context Switch:_ `[ My Space ]` | `[ Team ]`
  - _Leave Duration:_ `[ Full Day ]` | `[ First Half ]` | `[ Second Half ]`
  - _Theme Switch:_ `[ Light ]` | `[ Dark ]` | `[ System ]`

---

### Component 5: Card & Bento Grid Tiles

- **Base Card:** Radius `16px`, Background `color/surface`, 1px border `color/border`, Padding `16px`.
- **Highlight Card:** Radius `16px`, Background `color/brand-soft`, 1px border `color/brand` (30% opacity).
- **Bento Grid Layout Variants:**
  - **Small Tile (1:1 Ratio, approx 163×140 pt):** Icon container + metric value + caption (e.g., Upcoming Holiday).
  - **Wide Tile (2:1 Ratio, 343×110 pt):** Full row card with dual column data or linear progress bar.
  - **Tall Tile (1:2 Ratio):** Side-by-side metric comparison.

---

### Component 6: The Punch Card (Hero Home Component)

- **Dimensions:** Full screen width minus 32px padding (`343px`), Radius `20px`, Background `color/surface`, 1px border `color/border`, Padding `20px`.
- **Top Header Row:**
  - Left: Location Chip with live animated pulsing green dot: `In Office ✓` or `184m away`.
  - Right: Current Date: `Mon, Oct 26` (Caption 12-Medium).
- **Middle Stat Block:**
  - Worked Today (live, ticks every minute): `4h 22m` (Display 28, SemiBold).
  - Check-in Time: `Checked in at 09:14 AM • Target 8h` (Body 14, `color/text-muted`).
  - Before check-in: `Not checked in yet • Shift starts 09:30 AM`. A wall clock is not shown; the phone already has one.
- **Bottom Action:**
  - Embedded **Component 2** (Swipe to confirm check in / out).

---

### Component 7: Leave Balance Tile

- **Dimensions:** Width `163px` (fits 2-column grid), Height `150px`, Radius `16px`, Padding `16px`.
- **Header:** Leave Category title (`Casual Leave`) + 20px icon in soft orange container.
- **Middle Visual:** Circular SVG Progress Ring (Diameter `48px`, stroke `4.5px`, track `color/border`, fill `color/modules/leave` for every leave type — see §1.3).
- **Footer:** **"4"** (Heading 20, SemiBold) + `days left of 10` (Caption 12, `color/text-muted`). Always say "left", so the number is never read as "used".

---

### Component 8: List Item & Swipeable Action Card

- **Dimensions:** Height `68px`, Width `100%`, Padding `12px 16px`, Radius `16px`, Background `color/surface`.
- **Standard Elements:**
  - Left: 40px Avatar with status ring.
  - Center Column: Title (Subhead 16, SemiBold) over Subtitle / Timestamp (Caption 12, `color/text-muted`).
  - Right: Status Chip or Date Label.
- **Swipeable Variant (Manager Approval Queue):**
  - **Swipe Right (Threshold ≥ 90px):** Reveals action tray `status/approved` foreground with `Check` icon and "Approve".
  - **Swipe Left (Threshold ≥ 90px):** Reveals action tray `status/rejected` foreground with `X` icon and "Reject" (opens the reason sheet).
  - **Undo:** An approve shows a toast _"Approved Rahul's leave · Undo"_ for 5s. The API call is sent only after the toast closes, so an accidental swipe costs nothing.
  - **Buttons fallback:** `[ Reject ]` `[ Approve ]` stay visible on the card — swipe is a shortcut, not the only way (accessibility).

---

### Component 9: Date Block

- **Dimensions:** Width `52px`, Height `62px`, Radius `12px`, Background `color/bg`, 1px border `color/border`.
- **Content Stack:**
  - Top: Day of week (`MON` in Caption 12, Uppercase, `color/text-muted`).
  - Bottom: Day number (`26` in Subhead 16, SemiBold, `color/text`).

---

### Component 10: Calendar Month View

- **Header:** Month selector with pagination arrows: `< October 2026 >`.
- **Weekday Header:** 7 columns (`S`, `M`, `T`, `W`, `T`, `F`, `S`) in Caption 12-Medium.
- **Day Cell (40 × 44 pt):**
  - Day number centered.
  - Dot indicator row below number (diameter `5px`):
    - Present `color/brand` | Leave `modules/leave` | Late `status/late` | Absent `status/absent` | Half-day `status/half-day` | Holiday / week-off `status/holiday`.
    - A late half-day shows two dots (half-day + late).
  - Selected state: Rounded rectangle outline in `color/brand`.
- **Date picker (single date, `DatePicker`):** the same header, weekday row and 40 × 44 pt cells, always 6 weeks so the sheet keeps its height when the month changes. No dot row.
  - Selected: Rounded rectangle (`radius/button`) filled `color/brand-strong`, day number in `color/surface`, Body 14-Medium.
  - Today: 1px `color/brand` ring, unless it is also selected.
  - Other month: day number in `color/text-muted`; tapping it moves to that month.
  - Unavailable (outside `min`/`max`, or rejected): `color/text-muted`, struck through, 50% opacity; not pickable.
  - Tapping the month opens a 3 × 4 month grid; tapping the year opens years x−10…x+10. The selected month or year uses the selected-day fill.

---

### Component 11: Form Inputs & Selectors

- **Text Input:** Height `48px`, Radius `12px`, Background `color/surface`, 1px border `color/border`, Padding `0 16px`. Focus state: 1.5px border `color/brand`.
- **Textarea:** Min-height `100px`, Radius `12px`, Padding `12px 16px`.
- **Date-Range Picker Field:** Twin date inputs showing `From` and `To` dates with calendar icon trigger.
- **Select / Dropdown:** Height `48px` with trailing `CaretDown` icon, opens bottom sheet picker.

---

### Component 12: Bottom Sheet

- **Backdrop:** `rgba(0,0,0,0.45)` dim only. No blur — it drops frames on mid-range Android phones.
- **Container:** Radius `24px` on top-left and top-right, Background `color/surface`, 1px border `color/border`.
- **Drag Handle:** Centered pill `36px × 4px`, Background `color/border`, positioned `8px` from top.
- **Header Row:** Sheet Title (Heading 20) + Close Button (`X` in 32px circular soft grey button).

---

### Component 13: Floating Pill Bottom Nav + FAB

- **Floating Dock Dimensions:** Height `60px`, Floating `24px` above bottom safe area, Radius `9999px`, Background `color/surface`, 1px border `color/border`.
- **Navigation Items (4):**
  1. Home (`House`) — My Space / Team toggle; managers reach Approvals from the Team view
  2. Attendance (`CalendarCheck`)
  3. Leave (`Umbrella`)
  4. People (`UsersThree`) — directory, kudos wall, 1-on-1 notes, anonymous feedback
- **Profile** opens from the avatar in the Top Bar (Component 14), not a tab.
- **Active State:** Dark circular badge `38px × 38px`, Background `color/brand-strong`, Icon white Phosphor Fill.
- **Floating Action Button (FAB):** Detached circular button `52px × 52px`, Background `color/brand-strong`, Icon `Plus` (White, 24px). Opens a small action menu: Apply leave · Regularize · Give kudos.

---

### Component 14: Top Bar

- **Dimensions:** Height `52px` + Top Safe Area Inset.
- **Left:** App wordmark (`krew.`, see [§9](#9-logo--app-icon)) or Back Button (`CaretLeft`, 24px).
- **Center:** Context switcher or title.
- **Right Elements:**
  - Notification Bell (`BellSimple`) with red unread indicator dot (`6px`).
  - User Avatar (`32px` circle with subtle border).

---

### Component 15: Avatar & Avatar Group

- **Single Avatar:**
  - Sizes: `24px` (XS), `32px` (SM), `40px` (MD), `64px` (LG).
  - Online Dot: `8px` green circle anchored at bottom right with 1.5px `surface` border.
- **Avatar Group (Overlapping):**
  - Horizontal row with `-8px` negative margin.
  - Overflow Counter Badge: `+3` in soft grey circle.

---

### Component 16: System States & Feedback

- **Toast:** Floating pill (Height `44px`), floating `20px` below top bar, status icon + message.
- **Skeleton Loader:** Rounded rectangle with continuous shimmer animation (1500ms cycle), Background `color/border`.
- **Empty State:** Soft-colored module illustration box (`64 × 64px`) + Heading ("No Pending Requests") + Body text + CTA button.
- **Error State:** Red soft container + Warning icon + "Retry" secondary button.

---

### Component 17: Kudos Card

- **Container:** Radius `16px`, Background `color/accent-pink-soft`, 1px border `color/accent-pink` (25% opacity), Padding `16px`.
- **Header:** Sender Avatar (`32px`) → Recipient Avatar (`32px`) + Badge Tag (🌟 `Team Player`).
- **Message Body:** Body 14, regular text: _"Thank you for helping unblock the deployment on Friday night!"_
- **Footer:** Timestamp (`2 hours ago`) + Heart reaction button with live counter.

---

### Component 18: Activity Timeline Item

- **Left Guide:** 2px vertical rule in `color/border`.
- **Timeline Node:** 24px circular container with module icon centered.
- **Right Block:**
  - Action Headline: `Checked In at Office` (Subhead 16, Medium).
  - Timestamp: `Today at 09:14 AM` (Caption 12, `color/text-muted`).
  - Note / Tag: `On-time • In office (42m from Cyber City office)`.

### Component 21: One-Time Password (OTP) Input

- **Primitives:** Composed of semantic `<InputOTPGroup>` and `<InputOTPSlot>` (Web: `@krew/ui`, Native: `@krew/ui-native`).
- **Dimensions & Touch Targets:**
  - Standard slot: 48×56px (`w-12 h-14`), 12px border radius (`rounded-button`), 8px gap between slots.
  - Mobile compact: scales to 40×52px on viewports `< 360px` to guarantee zero overflow on 320px screens.
- **States & Tokens:**
  - Idle/Default: `bg-surface`, `border border-border`.
  - Focused/Active: `border-brand`, `ring-4 ring-brand/12`, blinking brand cursor.
  - Filled: `border-brand`, font `heading-20` Geist Semibold, `tabular-nums`, `text-text`.
  - Error: `border-status-rejected bg-status-rejected-bg text-status-rejected`.
  - Disabled: `opacity-50`, non-editable.
- **Keyboard & Validation (`type` prop):**
  - `type="number"` (default): Numeric keypad (`inputMode="numeric"` on Web, `keyboardType="number-pad"` on Native), strips non-digits.
  - `type="text"`: Standard keyboard, strips non-alphanumeric, auto-capitalizes to uppercase.
- **Native Implementation:**
  - Strictly follows workspace rules: Built using own `Input` and `Button` (no raw `TextInput` or `Pressable` from `react-native`).
  - Invisible single `Input` (`opacity: 0`, pointer-events none) supports seamless 1-tap SMS autofill (`textContentType="oneTimeCode"`, `autoComplete="sms-otp"`).
  - Tapping any `InputOTPSlot` focuses the internal input.
- **Feedback & Motion:**
  - Haptics: `Haptics.selectionAsync()` on typing/deletion; `Haptics.notificationAsync(Error)` on invalid code.
  - Shake Animation: Spring shake sequence on error. Respects `useReducedMotion()` / `prefers-reduced-motion: reduce`.

---

## 7. Token Source of Truth

These values live once, in [`packages/ui-shared/src/tokens/tokens.ts`](../packages/ui-shared/src/tokens/tokens.ts) of the monorepo (see [architecture.md §2](./architecture.md#2-repo-layout)).
All web, native and preset files are generated from that one file:

- Web: [`packages/ui/src/styles/tokens.css`](../packages/ui/src/styles/tokens.css)
- Mobile: [`packages/ui-native/src/tokens.css`](../packages/ui-native/src/tokens.css)
- Preset: [`packages/ui-native/src/tailwind-preset.cjs`](../packages/ui-native/src/tailwind-preset.cjs)

Color contrast is tested automatically against WCAG AA in [`packages/ui-shared/src/tokens/contrast.test.ts`](../packages/ui-shared/src/tokens/contrast.test.ts).
If a value changes, change it in `packages/ui-shared/src/tokens/tokens.ts` and regenerate with `bun run --cwd packages/ui-shared generate:tokens`.

---

## 8. Motion & Haptics

**Principles**

- Motion confirms an action or shows where something came from. Never decorative.
- Springs, not linear easing. Standard transitions settle in **150–250ms**; anything over 300ms feels slow in a daily tool.
- Skeletons instead of spinners for screen loads (shimmer `1500ms` loop; Light `color/border → color/bg`, Dark `color/border → color/surface`).

- Respect the OS "Reduce Motion" setting: springs become 150ms fades, no shimmer.

**Springs (Reanimated)**

```ts
export const QuickSpring = { damping: 20, stiffness: 220, mass: 0.7 } // buttons, chips, toggles
export const FluidSpring = { damping: 18, stiffness: 160, mass: 0.9 } // sheets, modals
export const BouncySpring = { damping: 12, stiffness: 180, mass: 0.8 } // success check, kudos heart
```

**Gestures**

| Gesture                | Trigger                         | Result                                                                               |
| :--------------------- | :------------------------------ | :----------------------------------------------------------------------------------- |
| Swipe to check in/out  | Thumb past **80%** of track     | Locks, check icon scales `0.5 → 1` (Bouncy); released early → snaps back (Quick)     |
| Swipe approve / reject | Card moved **≥ 90px**           | Approve: card collapses (200ms) + Undo toast. Reject: snaps back, opens reason sheet |
| Bottom sheet dismiss   | Drag down > 120px or fast flick | Sheet closes (Fluid)                                                                 |
| Progress ring          | Screen focus                    | Fills in 400ms, `Easing.out(Easing.quad)`                                            |

**Haptics (expo-haptics)**

| Action                                        | Call                         |
| :-------------------------------------------- | :--------------------------- |
| Check-in / out locked                         | `impactAsync(Heavy)`         |
| Approve (after Undo window) / leave submitted | `notificationAsync(Success)` |
| Reject swipe                                  | `impactAsync(Medium)`        |
| Sheet snap                                    | `impactAsync(Light)`         |
| OTP digit, segmented switch                   | `selectionAsync()`           |

---

## 9. Logo & App Icon

Source files live in [`docs/brand/`](./brand/). Export every size from these. Never redraw the mark or retype the wordmark.

**Concept:** the dot is a person who is present (checked in), which is the app's core daily action. The icon "k" is the same Outfit "k" as the wordmark. Its upper arm is shortened, and the dot sits on the arm's axis, so arm and dot read as body and head.

### 9.1 Wordmark

- Lowercase `krew` in Outfit SemiBold (outlined paths, not live text), followed by a baseline dot.
- **Light:** text `color/text` `#111827`, dot `color/brand` `#1E9E6A`. **Dark:** text `#F3F4F6`, dot `#34C88A`.
- Transparent background, with clear space equal to the height of the dot on every side.
- Minimum width: `64px` on screen. Below that, use the icon.
- Files: `krew-wordmark-light.svg`, `krew-wordmark-dark.svg` (viewBox `2598 × 933`).

### 9.2 Icon

- White "k" plus a `#34C88A` dot on `color/brand-strong` `#0F5C43`.
- The mark is optically centered on the canvas, and its bounding box is within ±4 units of the center (1024 canvas).
- Exactly 2 shapes: no gradient, shadow, or outline. The dot is always the only green element.
- Files: `krew-icon.svg` (rounded `rx 224`, for web and splash), `krew-icon-square.svg` (full bleed, for iOS and Apple touch, where the OS applies the mask).

### 9.3 Platform exports

| Target                      | File                                             | Size   | Source                        | Notes                                                                                 |
| :-------------------------- | :----------------------------------------------- | :----- | :---------------------------- | :------------------------------------------------------------------------------------ |
| iOS / Expo app icon         | `apps/mobile/assets/icon.png`                    | 1024   | `krew-icon-square.svg`        | No alpha channel, no rounded corners (App Store requirement)                          |
| Android adaptive foreground | `apps/mobile/assets/android-icon-foreground.png` | 512    | `android-icon-foreground.svg` | Transparent. Mark inside the **66dp safe circle** of the 108dp canvas (`scale 0.068`) |
| Android adaptive background | `apps/mobile/assets/android-icon-background.png` | 512    | —                             | Solid `#0F5C43`; `app.json` `backgroundColor` matches                                 |
| Android themed (monochrome) | `apps/mobile/assets/android-icon-monochrome.png` | 432    | `android-icon-monochrome.svg` | Single white silhouette (k + dot), transparent. The OS tints it                       |
| Splash                      | `apps/mobile/assets/splash-icon.png`             | 1024   | `krew-icon.svg`               | Rounded icon on transparent                                                           |
| Expo web favicon            | `apps/mobile/assets/favicon.png`                 | 48     | `krew-icon.svg`               |                                                                                       |
| Web favicon                 | `apps/web/app/icon.svg`                          | vector | `krew-icon.svg`               | Picked up automatically by Next.js                                                    |
| Apple touch icon            | `apps/web/app/apple-icon.png`                    | 180    | `krew-icon-square.svg`        |                                                                                       |

**Small sizes:** at `16px`, the dot may grow to about `2px` radius so it doesn't blur into the arm. Never change the letterform.

### 9.4 Don't

- Recolor the "k" or the dot (for example, a green "k" or a white dot on a colored icon). The only exception is the monochrome export.
- Place the wordmark on a photo or on any background other than `color/bg`, `color/surface`, or `#0F5C43` (use the dark-mode wordmark on `#0F5C43`).
- Stretch, rotate, outline, or add effects to it.
- Use the old top-bar text "Krew •" as a logo. Use the wordmark SVG.
