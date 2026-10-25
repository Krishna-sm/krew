# Krew — Internal Team HR & Attendance App

> Lightweight internal HR app for small teams (10–50 people): attendance, leave, feedback and a team directory. Expo mobile app (iOS + Android) with a web admin panel.

---

## Docs

| Doc                                                            | What's in it                                                                                                        |
| :------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------ |
| **[product.md](./product.md)**                                 | Modules (employee, attendance, leave, feedback), Phase 2 ideas — Hinglish                                           |
| **[architecture.md](./architecture.md)**                       | Stack, repo layout, auth, permissions (RBAC + scope), server-side rules, hosting & cost, how features add schema    |
| **[design.md](./design.md)**                                   | Tokens (Light/Dark), WCAG contrast, typography, icons, 18 components, motion & haptics                              |
| **[phone-login-flow-design.md](./phone-login-flow-design.md)** | Phone login + OTP design exploration: 5 visual variants, screen anatomy, states. Reference for the phone login epic |
| **[phone-login-demo.html](./phone-login-demo.html)**           | Clickable HTML demo of the phone login flow: country picker, OTP boxes, resend timer, errors                        |

**Not here on purpose:** database schema and screen layouts. Both are written per feature, when that feature is built — schema in `packages/db/schema/<feature>.ts`, screens in Figma using only the tokens and components from design.md.

---

## Goals

1. **Anti-bloat:** only what a 10–50 person team uses daily — check-in/out, leave, feedback, directory.
2. **Calm & minimal:** soft rounded cards, 1px borders instead of shadows, bento home, generous whitespace.
3. **Low friction:** email OTP login, one-swipe punch, one-swipe approvals with team-overlap warnings, quick kudos.
4. **Cheap to run:** free tiers to start (see [architecture.md §6](./architecture.md#6-hosting--cost)).
