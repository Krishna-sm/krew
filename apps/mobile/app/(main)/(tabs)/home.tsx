import { TAB_ROUTES } from "@/components/navigation/tab-routes"
import { useNetworkStatus } from "@/features/network"
import {
  LocationPermissionSheet,
  useLocationGate,
} from "@/features/permissions"
import { getCurrentCoordinates } from "@/features/punch"
import { QuickActionsSection } from "@/features/quick-actions"
import { authClient } from "@/lib/auth-client"
import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Button } from "@krew/ui-native/components/button"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import * as React from "react"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export default function MainHomeRoute() {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const { data: session } = authClient.useSession()
  const locationGate = useLocationGate()
  const { isOnline } = useNetworkStatus()
  const [punching, setPunching] = React.useState(false)

  const handlePunch = async () => {
    setPunching(true)
    try {
      const coordinates = await getCurrentCoordinates()
      console.log("[punch]", coordinates)
      toast.success(t("common.actions.punch"))
    } catch (error) {
      console.warn("[punch]", error)
      toast.error(t("punch.errors.locationUnavailable"), {
        description: t("punch.errors.locationUnavailableDescription"),
      })
    } finally {
      setPunching(false)
    }
  }

  const userName = session?.user?.name
  const employeeId = session?.user?.id
    ? session.user.id.slice(0, 8).toUpperCase()
    : "—"

  return (
    <View testID="main-home-screen" className="flex-1 bg-bg">
      <Header
        topInset={insets.top}
        background="none"
        className="bg-bg"
        style={{ paddingHorizontal: 20 }}
      >
        <Header.Content>
          <View className="flex-col justify-center">
            <Typography
              variant="heading-20"
              color="text"
              numberOfLines={1}
              className="font-semibold"
            >
              {userName
                ? t("common.home.greeting", { name: userName })
                : t("common.home.greetingFallback")}
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-0.5"
            >
              {t("common.home.employeeId", { id: employeeId })}
            </Typography>
          </View>
        </Header.Content>

        <Header.Actions style={{ marginRight: 0 }}>
          <Header.Action
            icon={<Icon name="Bell" size={26} color="text" />}
            accessibilityLabel={t("common.settings.notifications")}
            testID="home-notifications-action"
          />
          <Header.Action
            accessibilityLabel={t("common.profile.title")}
            onPress={() => router.push("/settings")}
            testID="home-profile-action"
          >
            <Avatar
              size="md"
              src={session?.user?.image}
              name={session?.user?.name ?? undefined}
            />
          </Header.Action>
        </Header.Actions>
      </Header>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom:
            TAB_ROUTES.length > 1
              ? insets.bottom + 96
              : Math.max(insets.bottom, 16) + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Button
          variant="primary"
          size="lg"
          loading={punching || locationGate.busy}
          disabled={!isOnline || punching || locationGate.busy}
          onPress={() => locationGate.ensure(handlePunch)}
          className="mt-2 w-full"
          testID="punch-entry-button"
        >
          {t("common.actions.punch")}
        </Button>

        <QuickActionsSection />

        <LocationPermissionSheet {...locationGate.sheet} />
      </ScrollView>
    </View>
  )
}
