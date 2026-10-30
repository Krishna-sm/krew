# @krew/ui

Web components. Before you use, change or add one, read [docs/components.md](../../docs/components.md).

Each component lives in `src/components/<name>/`, with `<name>.tsx`, `<name>.stories.tsx` (a `play` test on every story), `<name>.mdx`, `<name>.test.tsx` and an `index.ts` re-export. Hooks follow the same pattern in `src/hooks/<name>/`. A new or changed component or hook ships all of these, plus its section in `docs/components.md`, in the same PR. `bun run check:components-doc` fails otherwise. Storybook (`apps/storybook`) only renders these files: don't add stories there.
