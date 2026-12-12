# Glossary

Button and alert-action text comes from this list and nowhere else. Each row is a key in `common.actions` (`packages/locals/src/shared/locales/<locale>/common.json`), written in code as `t("common.actions.<key>")`.

## Rules

- **A general verb, no entity name.** The sheet, modal or dialog title already says what the action works on. `Create`, not `Create Department`. `Archive`, not `Archive Designation`.
- **One word per action.** An edit form saves with `Save`. Don't use `Save Changes`, `Update` or `Submit` for it.
- **The label never changes while the action runs.** No `Creating...`, `Saving...` or `Sending a new code…`. Set `loading` (or `disabled`) and keep the label. On mobile the button shows a spinner; on web it only shows as disabled.
- **A new verb is added here first.** Add the row to this table and the key to `common.actions` in every locale in the same change. `packages/locals` tests fail when the two differ.

Enforced by:

- `krew/button-label` (`scripts/check-rules.ts`), on `apps/web` and `apps/mobile`. The label of a `Button` or `Button.Label`, and each `children` in an `Alert`'s `actions`, must be a literal `t("common.actions.<key>")`. It can't be a string, a variable, a `t()` with a computed key, or a ternary on the button's (or the action's) `loading` / `disabled` value. A button that selects or navigates instead of acting declares it: `accessibilityRole` (mobile) or `role` (web) other than `button`, or `aria-current` / `aria-selected` / `aria-pressed` / `aria-checked` (web). The rule skips it.
- `packages/locals/src/shared/glossary.test.ts`: this table matches `common.actions` in every locale, and no locale has a `submitting` key.

## Actions

| Key            | English       | Use for                                                                    |
| :------------- | :------------ | :------------------------------------------------------------------------- |
| `create`       | Create        | Submit a form that adds a new record, or open that form from a list header |
| `save`         | Save          | Submit a form that changes an existing record                              |
| `update`       | Update        | Install a new app version. Not for saving a form                           |
| `cancel`       | Cancel        | Close a sheet, modal or dialog without doing anything                      |
| `delete`       | Delete        | Remove a record for good                                                   |
| `edit`         | Edit          | Open the form that changes a record                                        |
| `archive`      | Archive       | Hide a record from active use, keeping its history                         |
| `restore`      | Restore       | Bring an archived record back                                              |
| `transfer`     | Transfer      | Move members or employees to another record                                |
| `clone`        | Clone         | Copy records from another year or template                                 |
| `discard`      | Discard       | Throw away unsaved draft changes                                           |
| `review`       | Review        | Open the summary of draft changes before applying them                     |
| `apply`        | Apply         | Commit reviewed draft changes                                              |
| `close`        | Close         | Dismiss something that has nothing to cancel                               |
| `back`         | Back          | Go to the previous screen                                                  |
| `retry`        | Try again     | Repeat a request that failed                                               |
| `open`         | Open          | Open a sheet or dialog in a story or demo                                  |
| `sendCode`     | Send code     | Send a sign-in code                                                        |
| `resendCode`   | Resend code   | Send the sign-in code again                                                |
| `verify`       | Verify        | Check an entered code                                                      |
| `signIn`       | Sign in       | Start signing in                                                           |
| `signOut`      | Sign out      | End the session                                                            |
| `punch`        | Punch         | Record attendance                                                          |
| `punchIn`      | Punch in      | Check in at start of shift                                                 |
| `punchOut`     | Punch out     | Check out at end of shift                                                  |
| `allow`        | Allow         | Grant a permission the app asks for                                        |
| `openSettings` | Open settings | Go to the system settings to change a permission                           |
| `turnOn`       | Turn on       | Turn on a device service, such as location                                 |
| `notNow`       | Not now       | Put off a permission request                                               |
| `later`        | Later         | Put off an optional prompt, such as an app update                          |
| `switch`       | Switch        | Change an active mode, theme, or account                                   |
| `generate`     | Generate      | Create a new color combination or value from user preferences              |
