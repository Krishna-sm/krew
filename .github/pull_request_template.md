Brief: KREW-<number>

<!-- No brief? Delete the line above and close the issue this PR resolves at the bottom. -->

## Summary

<!-- The smallest view that makes the change clear: pseudocode, a call tree, a component tree, a file tree, a Mermaid diagram, or a `diff` on one of them. A line under it, never a paragraph. -->

## Scope & Target

- [ ] `apps/web` (Next.js admin portal)
- [ ] `apps/mobile` (Expo React Native app)
- [ ] `apps/api` (Hono API service)
- [ ] `apps/storybook` (Web component catalog)
- [ ] `packages/ui` / `packages/ui-native` (Design system tokens/components)
- [ ] `packages/db` (Schema / migrations)
- [ ] `packages/infra` / `packages/env` (Observability / Environment)

## Evidence

| Claim | Before | After |
| ----- | ------ | ----- |
|       |        |       |

<!--
One row per observable behavior: acceptance checks and every behavior the diff changes.
Claim: the behavior, and the page/screen and selector or text a reviewer checks.
Before/After: a screenshot/video, or a command run with its output. "Works" or "tested locally" is not proof.
For a test run, include the failing/passing test or command in a code block below the table.
-->

## Merge Danger

**Door:** two-way

<!-- "one-way" when a revert does not undo it cleanly: database schema migration that rewrites/drops data, breaking API contract change, or external integration dispatch. Add the `one-way-door` label. -->

**Blast Radius:** none

<!-- One word for what breaks if this is wrong, then the ramifications: layout, consumers, auth, data integrity, background jobs. Unfinished user-facing work must sit behind a feature flag. -->

**Gates:** none

<!-- one-way-door; needs-db-migration-review; needs-auth-review; needs-mobile-review; needs-design-review. Name the files or migrations that require each gate. -->

## Quality Checklist

- [ ] `bun run format:check` passes
- [ ] `bun run lint` passes
- [ ] `bun run typecheck` passes
- [ ] `bun run test` passes
- [ ] No placeholder components, no `any`, no `@ts-ignore`, no `eslint-disable`

## Assumptions

<!-- Every design or architectural decision where a teammate would have answered a clarifying question, one line each. If none, delete this section. -->

Closes #
