---
name: Bug Report
about: Create a detailed report to help reproduce and fix an issue
title: "[BUG] "
labels: ["bug", "needs-triage"]
assignees: []
---

## Description

<!-- A clear and concise description of the bug. -->

## Affected Areas

- [ ] `apps/web` (Web Admin)
- [ ] `apps/mobile` (Expo Mobile App)
- [ ] `apps/api` (Hono API)
- [ ] `apps/storybook` (Storybook)
- [ ] `packages/db` (Database / Drizzle)
- [ ] `packages/infra` / Observability (Grafana / Tempo / Loki)
- [ ] Monorepo Tooling / CI

## Steps to Reproduce

1. Run command or navigate to '...'
2. Click on '....'
3. See error

## Expected Behavior

<!-- A clear and concise description of what should have happened. -->

## Actual Behavior / Evidence

<!-- Error outputs, screenshots, or screen recordings. -->

```text
Paste console / terminal output here
```

## Trace / Log Reference (if applicable)

- **Trace ID (Tempo):**
- **Log Query (Loki):**

## Environment Context

- **OS:** macOS / Linux / iOS / Android
- **Bun Version:** `bun --version` (should be >= 1.4.3)
- **Node/Runtime:**
- **Docker Compose:** (running / healthy)

## Additional Context

<!-- Any other context or related issues. -->
