import { PunchScreen } from "@/features/punch/components/punch-screen"
import { useT } from "@krew/locals/client"
import { colors } from "@krew/ui-shared/tokens"
import { Stack } from "expo-router"
import { useColorScheme } from "react-native"

export default function PunchRoute() {
  const { t } = useT()
  const scheme = useColorScheme() === "dark" ? "dark" : "light"

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: t("punch.title"),
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: colors.text[scheme],
          headerStyle: { backgroundColor: colors.surface[scheme] },
          headerShadowVisible: false,
        }}
      />
      <PunchScreen />
    </>
  )
}
