This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Run from the repo root. Each one builds the native app with `expo run:*`, installs it on the connected device and starts Metro for the dev build. Expo Go is not used (`expo-dev-client` is installed).

```bash
bun run dev:android            # Android app + API
bun run dev:ios                # iOS app + API
bun run dev:android:storybook  # Android Storybook only
bun run dev:ios:storybook      # iOS Storybook only
bunx expo install <package>    # in apps/mobile: resolves SDK-compatible versions; never npm/yarn/pnpm
bunx expo-doctor               # diagnose dependency and config issues
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- `ios/` and `android/` are committed (not Continuous Native Generation), so `expo run:*` and EAS build use them as they are and never regenerate them. A change to `app.json` (plugins, permissions, icons, app ID `com.krew.app`) does not reach the native projects on its own: apply it with `bunx expo prebuild --no-install` in `apps/mobile`, review the native diff and commit it. Never use `prebuild --clean`; it wipes hand edits in the native folders.
- After adding a library with native code, rebuild with `bun run dev:android` / `bun run dev:ios`; reloading JS is not enough.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
