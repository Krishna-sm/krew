# Issues, PRs and labels

## Issue and PR rule

- A PR that adds a **feature** (`feat`) or fixes a **bug** (`fix`) links an issue with `Closes #N`. The issue exists before the PR opens.
- Any other PR (`chore`, `docs`, `refactor`, `test`) may link an issue, but doesn't have to.
- We don't use briefs: no `Brief:` line in a PR body, and no brief-owner gate.

## Labels

This table is the full set. GitHub has exactly these labels, and a new label is added here in the same change that creates it.

| Label              | Color    | Description                                                   | Apply when                                                                                                                     | Applied by            | Effect                                                                                                                                                         |
| :----------------- | :------- | :------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------- | :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Preview:api`      | `5319e7` | Deploy this PR's apps/api preview to Vercel                   | You want a live API preview of the PR                                                                                          | PR author or reviewer | `deploy-api.yml` deploys `krew-api-pr-<n>.vercel.app` on its own Neon branch; removing the label deletes both. See [apps/api/README.md](../apps/api/README.md) |
| `Preview:ui`       | `5319e7` | Deploy this PR's Storybook (@krew/ui) preview to Vercel       | You want a live Storybook preview of the PR                                                                                    | PR author or reviewer | `deploy-storybook.yml` deploys `krew-storybook-pr-<n>.vercel.app`; removing the label deletes it. See [apps/storybook/README.md](../apps/storybook/README.md)  |
| `one-way-door`     | `B60205` | A revert does not undo this change                            | Data migration that drops or rewrites data, git history rewrite, a call to an outside system, a published version              | PR author             | Gate: the code owner of the files that make it one-way reviews and merges                                                                                      |
| `needs-code-owner` | `FBCA04` | Touches auth, permissions, DB schema, dependencies or deploys | The diff touches login, permissions, a DB schema or migration, `bun.lock` or a `package.json` dependency, or a deploy workflow | PR author             | Gate: the code owner of that area reviews and merges                                                                                                           |
| `bug`              | `d73a4a` | Something isn't working                                       | An issue reports broken behavior                                                                                               | Issue author          | A PR fixing it is a `fix` and must link the issue                                                                                                              |
| `enhancement`      | `a2eeef` | New feature or request                                        | An issue asks for new behavior                                                                                                 | Issue author          | A PR building it is a `feat` and must link the issue                                                                                                           |
| `documentation`    | `0075ca` | Improvements or additions to documentation                    | The work is docs only                                                                                                          | Issue or PR author    | None                                                                                                                                                           |
| `accessibility`    | `f143ab` | Barrier affecting people with disabilities                    | A barrier for screen reader, keyboard, contrast or motion users                                                                | Anyone                | None                                                                                                                                                           |
| `good first issue` | `7057ff` | Good for newcomers                                            | Small, well-scoped, no gate                                                                                                    | Maintainer            | None                                                                                                                                                           |
| `help wanted`      | `008672` | Extra attention is needed                                     | The owner is stuck or out of time                                                                                              | Maintainer            | None                                                                                                                                                           |
| `question`         | `d876e3` | Further information is requested                              | The issue can't be worked until someone answers                                                                                | Anyone                | None                                                                                                                                                           |
| `duplicate`        | `cfd3d7` | This issue or pull request already exists                     | Closing in favor of another issue or PR (link it)                                                                              | Maintainer            | Close it                                                                                                                                                       |
| `invalid`          | `e4e669` | This doesn't seem right                                       | Not a real problem, or not reproducible                                                                                        | Maintainer            | Close it                                                                                                                                                       |
| `wontfix`          | `ffffff` | This will not be worked on                                    | A deliberate no, with the reason in a comment                                                                                  | Maintainer            | Close it                                                                                                                                                       |

Each deployed app has its own `Preview:<target>` label, so a PR deploys only the previews it asks for. A new app (for example web in #44, as `Preview:web`) adds its label, its row here and its `gh label create` line in the same change. Closing a PR or converting it to draft removes every preview it has.

## Recreate the labels

The defaults come with every new GitHub repo. These four are ours:

```sh
gh label create Preview:api      --color 5319e7 --description "Deploy this PR's apps/api preview to Vercel"
gh label create Preview:ui       --color 5319e7 --description "Deploy this PR's Storybook (@krew/ui) preview to Vercel"
gh label create one-way-door     --color B60205 --description "A revert does not undo this change"
gh label create needs-code-owner --color FBCA04 --description "Touches auth, permissions, DB schema, dependencies or deploys"
```

Check the repo against this table:

```sh
gh label list --json name,color,description --jq 'sort_by(.name|ascii_downcase)[] | "\(.name)\t\(.color)\t\(.description)"'
```
