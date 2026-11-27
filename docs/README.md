# Krew — Internal Team HR & Attendance App

> Lightweight internal HR app for small teams (10–50 people): attendance, leave, feedback and a team directory. Expo mobile app (iOS + Android) with a web admin panel.

---

## Docs

| Doc                                                                                | What's in it                                                                                                                                      |
| :--------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| **[product.md](./product.md)**                                                     | Modules (employee, attendance, leave, feedback), Phase 2 ideas — Hinglish                                                                         |
| **[architecture.md](./architecture.md)**                                           | Stack, repo layout, auth, permissions (RBAC + scope), server-side rules, hosting & cost, how features add schema                                  |
| **[design.md](./design.md)**                                                       | Tokens (Light/Dark), WCAG contrast, typography, icons, 18 components, motion & haptics                                                            |
| **[components.md](./components.md)**                                               | Every built component on web and native: source, parts and key props. Read first before building UI                                               |
| **[access-control.md](./access-control.md)**                                       | Roles and role policy (RBAC with scope), `withPolicy`, `<HasPermission>`, super admin, and the map of the access-control work                     |
| **[infra.md](./infra.md)**                                                         | Infrastructure primitives: domain errors & HTTP mapping, validation helpers, form resolvers, and observability (`@krew/infra`)                    |
| **[ci.md](./ci.md)**                                                               | The one CI workflow: what each job runs on, how changes are detected, shared setup, cancelling                                                    |
| **[git-labels.md](./git-labels.md)**                                               | When a PR needs an issue, every label: when to apply it, who applies it, what it triggers                                                         |
| **[phone-login-flow-design.md](./phone-login-flow-design.md)**                     | Phone login + OTP design exploration: 5 visual variants, screen anatomy, states. Reference for the phone login epic                               |
| **[phone-login-demo.html](./phone-login-demo.html)**                               | Clickable HTML demo of the phone login flow: country picker, OTP boxes, resend timer, errors                                                      |
| **[shift-and-calendar-spec.md](./shift-and-calendar-spec.md)**                     | Employee Shift & Calendar architecture: week-off policies, effective dates, calendar overrides, and data model                                    |
| **[holiday-master-spec.md](./holiday-master-spec.md)**                             | Holiday Master & Calendar Management: weekly-off rules (Sat/Sun/alternate), gazetted & special day leaves, leave rationale, and resolution engine |
| **[holiday-management-hinglish-guide.md](./holiday-management-hinglish-guide.md)** | Internal Discussion & Industry Guide (Hinglish): Real-world cases (Darwinbox/Keka), Alternate Saturdays, Comp-off, Breakers, and Edge cases       |

## Git LFS

Images, fonts, video and PDFs (see `.gitattributes`) are stored in Git LFS. SVG stays in plain git. Once per machine:

```sh
brew install git-lfs
git lfs install --skip-repo   # filters only; husky owns the hooks (.husky/pre-push etc.)
git lfs pull                  # in an existing clone
```

Without `git-lfs` on your PATH the husky hooks stop the push, so pointers never reach GitHub without their files. EAS uploads your working copy as is, so run `git lfs pull` before `eas build`, or the app ships pointer files instead of its icons and fonts. CI pulls through `.github/actions/lfs-pull`, which fails if any tracked file is still a pointer.

**Not here on purpose:** database schema and screen layouts. Both are written per feature, when that feature is built — schema in `packages/db/schema/<feature>.ts`, screens in Figma using only the tokens and components from design.md.

---

## Goals

1. **Anti-bloat:** only what a 10–50 person team uses daily — check-in/out, leave, feedback, directory.
2. **Calm & minimal:** soft rounded cards, 1px borders instead of shadows, bento home, generous whitespace.
3. **Low friction:** email OTP login, one-swipe punch, one-swipe approvals with team-overlap warnings, quick kudos.
4. **Cheap to run:** free tiers to start (see [architecture.md §6](./architecture.md#6-hosting--cost)).
