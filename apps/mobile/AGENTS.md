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
bun run dev:android:storybook  # Android Storybook only (the `storybook` flavor, app.krew.ui)
bun run dev:ios:storybook      # iOS Storybook only
bunx expo install <package>    # in apps/mobile: resolves SDK-compatible versions; never npm/yarn/pnpm
bunx expo-doctor               # diagnose dependency and config issues
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Distributing test builds

Android test builds go to Firebase App Distribution. EAS is not used.

- `bun run distribute:android -- --version 1.2.0` builds the release APK as version `1.2.0` and sends it to the tester group. The build number is the minutes since 2026-01-01, so each build is higher than the last.
- `bun run distribute:android:ui -- --version 1.2.0` does the same for the on-device Storybook. It is a separate app, `app.krew.ui` ("Krew UI", pink icon), in the same Firebase project and tester groups. Firebase ties an app ID to one package name, so it uploads to `FIREBASE_ANDROID_STORYBOOK_APP_ID` (register the `app.krew.ui` Android app in the Firebase console once and copy its app ID into `.env.prod`).
- It reads `RELEASE_API_URL`, `FIREBASE_ANDROID_APP_ID` and `FIREBASE_TESTER_GROUPS` from the root `.env`, overridden by `.env.prod` (`bun run env:pull -- --target production` fills them in). With `FIREBASE_SERVICE_ACCOUNT` (role: Firebase App Distribution Admin) set there, it uses that key; otherwise sign in once with `bunx firebase-tools@15.34.1 login`.
- No GitHub workflow distributes builds any more (see [docs/ci.md](../../docs/ci.md)).

The APK is built for phones only (`arm64-v8a`, `armeabi-v7a`), not emulators, which roughly halves the native build. It is signed with the committed debug keystore, which is fine for testers but not for the Play Store. `EXPO_PUBLIC_*` values are bundled at build time, and a release build blocks cleartext HTTP, so `RELEASE_API_URL` must be the deployed `https` API. The version comes from `-PappVersionName` / `-PappVersionCode` in `android/app/build.gradle`, and the settings footer reads it back through `expo-application`.

## Rules

- Android has two product flavors in `android/app/build.gradle`: `krew` (`com.krew.app`, the app) and `storybook` (`app.krew.ui`, the on-device Storybook, with its label and icon in `android/app/src/storybook/res`). Variants are flavored (`krewDebug`, `storybookRelease`), so `expo run:android` needs `--variant` and `--app-id`; the package scripts pass them. Both apps register the `krew` scheme, because Expo CLI reads it from the main manifest to launch the dev client.
- `ios/` and `android/` are committed (not Continuous Native Generation), so `expo run:*` and EAS build use them as they are and never regenerate them. A change to `app.json` (plugins, permissions, icons, app ID `com.krew.app`) does not reach the native projects on its own: apply it with `bunx expo prebuild --no-install` in `apps/mobile`, review the native diff and commit it. Never use `prebuild --clean`; it wipes hand edits in the native folders.
- After adding a library with native code, rebuild with `bun run dev:android` / `bun run dev:ios`; reloading JS is not enough.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
