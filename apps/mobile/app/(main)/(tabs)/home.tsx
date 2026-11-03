import {
  LocationPermissionSheet,
  useLocationGate,
} from "@/features/permissions"
import { QuickActionsSection } from "@/features/quick-actions"
import { authClient } from "@/lib/auth-client"
import { BRAND } from "@/lib/brand"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Header } from "@krew/ui-native/components/header"
import { Image } from "@krew/ui-native/components/image"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export default function MainHomeRoute() {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const { data: session } = authClient.useSession()
  const locationGate = useLocationGate()

  return (
    <View testID="main-home-screen" className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none" className="bg-bg">
        <Header.Content>
          <View className="flex-row items-center gap-2.5">
            <Image
              src={BRAND.splashIcon}
              alt={BRAND.name}
              width={32}
              height={32}
              fit="contain"
            />
            <View className="flex-row items-end">
              <Typography variant="heading-20" color="text">
                {BRAND.name.toLowerCase()}
              </Typography>
              <View className="mb-1.5 ml-0.5 h-1.5 w-1.5 rounded-full bg-brand" />
            </View>
          </View>
        </Header.Content>

        <Header.Actions>
          <Header.Action
            icon="Bell"
            accessibilityLabel={t("common.actions.notifications")}
            testID="home-notifications-action"
          />
          <Header.Action
            icon="User"
            accessibilityLabel={t("common.actions.profile")}
            onPress={() => router.push("/(main)/(tabs)/settings")}
            testID="home-profile-action"
          />
        </Header.Actions>
      </Header>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: insets.bottom + 96,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mt-4 gap-2">
          <Typography variant="display-28" color="text">
            {session?.user?.name
              ? `Welcome, ${session.user.name}`
              : t("auth.title")}
          </Typography>
          {session?.user?.phoneNumber ? (
            <Typography variant="body-14" color="text-muted">
              {session.user.phoneNumber}
            </Typography>
          ) : null}
        </View>

        <Button
          variant="primary"
          size="lg"
          loading={locationGate.busy}
          disabled={locationGate.busy}
          onPress={() => locationGate.ensure(() => router.push("/punch"))}
          className="mt-8 w-full"
          testID="punch-entry-button"
        >
          {t("punch.actions.punch")}
        </Button>

        <QuickActionsSection />

        <LocationPermissionSheet {...locationGate.sheet} />
      </ScrollView>
    </View>
  )
}
