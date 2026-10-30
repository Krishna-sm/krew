# Mobile Phone Number Login & OTP Verification Flow (iPhone 15)

High-fidelity UI specification for the mobile-only (393 × 852 pt, iPhone 15) authentication flow: **Screen 1 (Phone Number Entry & Country Picker)** and **Screen 2 (4-Digit OTP Verification & Keypad)**.

> **Status:** design exploration (AI-generated). It is the visual reference for the phone login epic. Where it conflicts with the decisions in the epic and in #23 (OTP length, resend timing, token usage), the epic wins. Interactive demo: [`phone-login-demo.html`](./phone-login-demo.html).

---

## 1. Visual Design Variants (Side-by-Side Comparison)

![Variant 2 — Calm HR / Workplace (Krew Official Tokens)](./references/phone-login/krew-login-flow.jpg)
![Variant 4 — Dark Mode Premium (Obsidian & Mint)](./references/phone-login/dark-login-flow.jpg)
![Variant 1 — Minimal Reference Match (Violet Chat)](./references/phone-login/minimal-login-flow.jpg)
![Variant 3 — Bold & Playful (Coral & Circular OTP)](./references/phone-login/playful-login-flow.jpg)
![Variant 5 — Card-Based Security-Focused (Fintech)](./references/phone-login/fintech-login-flow.jpg)

---

## 2. Variant System Specifications

| Attribute             | Variant 1 (Minimal) | Variant 2 (Krew Calm HR) ⭐ | Variant 3 (Playful)      | Variant 4 (Dark Mode)            | Variant 5 (Fintech Card)   |
| :-------------------- | :------------------ | :-------------------------- | :----------------------- | :------------------------------- | :------------------------- |
| **Canvas Background** | `#FFFFFF`           | `#F6F8F7` (`color/bg`)      | `#FAF7F2` Cream          | `#0E1211` (`color/bg.dark`)      | `#EEF2F6` Cool Grey        |
| **Surface Fill**      | `#F4F4FA`           | `#FFFFFF` (`color/surface`) | `#FFFFFF`                | `#171C1A` (`color/surface.dark`) | `#FFFFFF` (Elevated Card)  |
| **Primary Brand**     | `#5B5BF0` Violet    | `#0F5C43` (`brand-strong`)  | `#FF6B50` Coral          | `#34C88A` (`brand.dark`)         | `#0B4F9C` Trust Blue       |
| **Border Style**      | Flat, no borders    | 1px `#E5E7EB` border        | Soft pill borders        | 1px `#262C2A` border             | 24px radius card shadow    |
| **OTP Box Shape**     | 64×64 rounded 12px  | 64×64 rounded 12px          | 64×64 circular (r: 32px) | 64×64 rounded 12px               | 64×64 rounded 12px         |
| **Countdown UI**      | Muted inline text   | Pill chip with Clock icon   | Circular progress ring   | Horizontal shrinking bar         | Tertiary button with dot   |
| **Header Accent**     | Chat bubble mark    | Employee check-in line art  | Friendly emoji doodles   | Minimal mint mark                | Security shield-lock badge |

---

## 3. Screen 1: Phone Number & Country Picker Sheet

### Layout & Anatomy

- **iOS Status Bar**: Height 54pt, Dynamic Island margin (393×852pt canvas).
- **Brand Header**: Small `krew.` wordmark at top-left (`padding-horizontal: 20px`).
- **Illustration**: Line illustration of employee checking in with phone (80×80pt) directly above heading.
- **Header Group**:
  - Heading: "Welcome back" (24px, Outfit Semibold, `#111827`, line height 32px).
  - Subtext: "Log in with your phone number" (15px, Outfit Regular, `#4B5563`).
- **Input Group**:
  - Field label: "Phone number" (14px, Outfit Medium, `#374151`, `margin-bottom: 8px`).
  - Single row (`height: 52px`):
    - **Country Picker Trigger Button**: 84px wide, `radius: 12px`, soft grey background (`#F3F4F6`), containing Flag (🇮🇳), Dial Code (`+91`), and Chevron-Down icon (16×16pt). Minimum touch target: 52×84pt (> 44×44pt).
    - **Divider / Gap**: 8px spacing.
    - **Phone Input Field**: Flex 1, `height: 52px`, `radius: 12px`, soft grey fill (`#F3F4F6`), 1px subtle focus border (`color/brand-text`), placeholder "Enter phone number" (`#9CA3AF`), formatted text entry.
  - Helper text below field: "We'll send you a 4-digit code by SMS." (13px, `#6B7280`, `margin-top: 8px`).
- **Primary CTA**:
  - Full-width "Send code" button pinned above home indicator: `height: 52px`, `radius: 12px`.
  - **Disabled State**: Background `#E5E7EB`, text `#9CA3AF`, pointer-events disabled.
  - **Active State**: Solid `#0F5C43` (`color/brand-strong`), text `#FFFFFF` (Contrast 7.98:1, AAA).
  - Pinned `padding-bottom: 24px` + Home Indicator clearance (34pt).

### Country Picker Bottom Sheet

- **Container**: Elevated bottom sheet with `radius-top: 24px`, background `#FFFFFF` (Light) / `#171C1A` (Dark).
- **Handle**: 36×5px rounded grey pill centered at top (`margin-top: 8px`).
- **Title**: "Select country" (18px, Outfit Semibold, centered).
- **Search Field**: 44px tall, rounded 10px, search magnifying glass icon + placeholder "Search country or code".
- **List Rows**:
  - `height: 54px`, `padding-horizontal: 20px`.
  - Left: Flag emoji + Country Name (15px Outfit Regular).
  - Right: Dial Code (`+91`, `+1`, `+44`) in `#6B7280`.
  - Selected row state: Checkmark icon (20×20pt, `#0F5C43`) with soft tint container `#E7F6EF`.

---

## 4. Screen 2: OTP Verification & iOS Number Pad

### Layout & Anatomy

- **Top Navigation**: Left-aligned Back button (`<`) with 44×44pt hit target.
- **Header Group**:
  - Heading: "Verify phone" (24px, Outfit Semibold).
  - Subtext: "Code sent to +91 98765 43210" with adjacent inline "Edit" link in `color/brand-text` (`#0F7A50`, AA compliant).
- **4-Digit OTP Input Field Grid**:
  - 4 discrete boxes: 64×64pt each, `radius: 12px`, spaced by 12px (`gap: 12px`).
  - **State 1 (Filled)**: Solid `#0F5C43` background, white number text (24px Outfit Bold, `#FFFFFF`).
  - **State 2 (Focused/Active)**: Surface `#FFFFFF`, 2px solid `#1E9E6A` border, glowing cursor/caret.
  - **State 3 (Empty)**: Soft grey fill `#F3F4F6`, 1px border `#E5E7EB`.
  - **State 4 (Error Variant)**: 1.5px solid `#B91C1C` border, soft red tinted background `#FEE2E2`.
- **Resend Countdown Area**:
  - **Active Countdown (01:59 down to 00:01)**:
    - Chip: Soft pill `#F3F4F6` with Clock icon + "Resend in 01:59" (or inline text).
    - Link: Disabled grey text, unclickable.
    - Numerical stability: CSS `font-variant-numeric: tabular-nums` to eliminate character jitter during tick.
  - **Expired Countdown (00:00)**:
    - Text: "Didn't get the code?"
    - Action link: "Resend code" rendered in `color/brand-text` (`#0F7A50`), underline on hover/press, active touch target. Tapping resets the timer to 120 seconds.
- **Primary CTA**:
  - Full-width "Verify" button (52px, `radius: 12px`, solid `#0F5C43`).
- **iOS Numeric Keypad**:
  - Keypad height: 291pt standard iOS 17/18 numeric keyboard.
  - Autofill Banner: Pinned directly on top of keypad: "From Messages: 2413" with key icon, 44pt touchable banner allowing 1-tap SMS OTP code insertion.
- **Inline Error Feedback**:
  - Positioned 12px below OTP boxes: Red error text "Incorrect code. 2 attempts left." with alert icon (`#B91C1C`).

---

## 5. Token & Accessibility Compliance Matrix

```typescript
// Token bindings from @krew/ui-shared/tokens (packages/ui-shared/src/tokens/tokens.ts)
export const loginTokens = {
  colors: {
    bg: colors.bg.light, // #F6F8F7
    surface: colors.surface.light, // #FFFFFF
    primaryAction: colors["brand-strong"].light, // #0F5C43
    primaryActionText: colors.surface.light, // #FFFFFF (Contrast: 7.98:1 -> AAA)
    linkText: colors["brand-text"].light, // #0F7A50 (Contrast: 5.36:1 -> AA)
    fieldFill: "#F3F4F6",
    fieldBorder: colors.border.light, // #E5E7EB
    errorBorder: colors["status-rejected"].light, // #B91C1C
    errorBg: colors["status-rejected-bg"].light, // #FEE2E2
  },
  typography: {
    fontFamily: fonts.family, // "Outfit"
    title: typography["heading-20"],
    body: typography["body-14"],
  },
  radius: {
    input: radius.button, // 12px
    button: radius.button, // 12px
    sheet: radius.sheet, // 24px
  },
}
```

### WCAG 2.1 Level AA / AAA Validation

1. **Primary Button Text**: `#FFFFFF` on `#0F5C43` = **7.98:1** (Exceeds WCAG AAA requirement of 7.0:1).
2. **Text Links ("Edit", "Resend code")**: `#0F7A50` on `#F6F8F7` = **5.36:1** (Exceeds WCAG AA requirement of 4.5:1).
3. **Helper & Subtitle Text**: `#4B5563` on `#F6F8F7` = **7.09:1** (Exceeds WCAG AAA requirement).
4. **Touch Target Size**:
   - Country picker button: `52 × 84pt` (Exceeds 44 × 44pt).
   - "Send code" / "Verify" buttons: `52 × 353pt` (Exceeds 44 × 44pt).
   - Back button: `44 × 44pt` bounding box.
   - OTP boxes: `64 × 64pt` each.
   - Resend link touch area padded to `44pt` height.

---

## 6. Security Architecture: Zero-Knowledge Account Enumeration Defense

### Threat Model: Account Enumeration (OWASP WSTG-IDNT-04)

If Screen 1 returns an error (_"This number is not registered"_), automated adversaries can probe telephone lists to identify corporate employees, target executives, or harvest organizational rosters.

### Architectural Defense (NIST SP 800-63B & OWASP ASVS)

1. **Uniform HTTP 200 OK**:
   - Every structurally valid phone number receives an identical HTTP `200 OK` response on Screen 1 and advances to Screen 2.
2. **Silent Dummy Session**:
   - **Registered User**: Gateway dispatches SMS OTP; verification session is initialized in cache with actual OTP hash.
   - **Unregistered User**: Backend silently suppresses SMS dispatch (zero SMS billing, no third-party spam). A dummy verification token is stored with a random unreachable hash.
3. **Constant-Time Response**:
   - Backend database queries use constant-time execution or artificial latency jitter (e.g., 300–450ms) to prevent side-channel timing attacks.
4. **Resend Endpoint Protection**:
   - Resend requests return `200 OK` ("Code sent") uniformly across both registered and unregistered sessions.
5. **Human Experience & HR Fallback**:
   - Screen 2 includes a neutral assistance prompt: _"If this number is linked to your organisation, your code will arrive shortly. Need an invite? Contact HR"_.
   - If an uninvited employee mistyped their number, the `Edit` button allows 1-tap correction without disclosing corporate membership.
