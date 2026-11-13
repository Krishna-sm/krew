#!/usr/bin/env bash
set -euo pipefail

: "${RELEASE_API_URL:?RELEASE_API_URL is not set: the https API URL baked into the release APK}"
: "${FIREBASE_ANDROID_APP_ID:?FIREBASE_ANDROID_APP_ID is not set: Firebase console > Project settings > Android app}"
FIREBASE_TESTER_GROUPS="${FIREBASE_TESTER_GROUPS:-internal}"
# krew: the app (com.krew.app). storybook: the on-device Storybook (app.krew.ui).
APP_FLAVOR="${APP_FLAVOR:-krew}"
case "$APP_FLAVOR" in
  krew) storybook=false ;;
  storybook) storybook=true ;;
  *) echo "APP_FLAVOR must be krew or storybook (got $APP_FLAVOR)" >&2; exit 1 ;;
esac
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"

if [[ "$RELEASE_API_URL" != https://* ]]; then
  echo "RELEASE_API_URL must be https: release builds block cleartext HTTP (got $RELEASE_API_URL)" >&2
  exit 1
fi

mobile_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
apk="$mobile_dir/android/app/build/outputs/apk/$APP_FLAVOR/release/app-$APP_FLAVOR-release.apk"
flavor_task="$(tr '[:lower:]' '[:upper:]' <<<"${APP_FLAVOR:0:1}")${APP_FLAVOR:1}"

gradle_args=("assemble${flavor_task}Release" -PreactNativeArchitectures=arm64-v8a,armeabi-v7a)
[[ -n "${APP_VERSION_NAME:-}" ]] && gradle_args+=("-PappVersionName=$APP_VERSION_NAME")
[[ -n "${APP_VERSION_CODE:-}" ]] && gradle_args+=("-PappVersionCode=$APP_VERSION_CODE")

(
  cd "$mobile_dir/android"
  EXPO_PUBLIC_API_URL="$RELEASE_API_URL" EXPO_PUBLIC_STORYBOOK="$storybook" ./gradlew "${gradle_args[@]}"
)

ref="${GITHUB_REF_NAME:-$(git -C "$mobile_dir" rev-parse --abbrev-ref HEAD)}"
release_notes="$(git -C "$mobile_dir" log -1 --format='%h %s') ($ref)"

bunx firebase-tools@15.34.1 appdistribution:distribute "$apk" \
  --app "$FIREBASE_ANDROID_APP_ID" \
  --groups "$FIREBASE_TESTER_GROUPS" \
  --release-notes "$release_notes"
