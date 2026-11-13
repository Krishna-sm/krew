import { openURL } from "expo-linking"
import { Platform } from "react-native"

import { useAppUpdate } from "../hooks/use-app-update"
import { AppUpdateSheet } from "./app-update-sheet"

const CHECK_FOR_UPDATES = !__DEV__ && Platform.OS === "android"

export function AppUpdateHost() {
  const { update, dismiss } = useAppUpdate("android", CHECK_FOR_UPDATES)

  return (
    <AppUpdateSheet
      update={update}
      onUpdate={(release) => void openURL(release.updateUrl)}
      onLater={dismiss}
    />
  )
}
