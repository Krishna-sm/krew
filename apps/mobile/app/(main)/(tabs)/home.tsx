import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import { RefreshControl, ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { TAB_ROUTES } from "@/components/navigation/tab-routes"
import { UpcomingHolidayCard, useTodayScheduleQuery } from "@/features/holidays"
import { LocationPermissionSheet } from "@/features/permissions"
import { PunchCard, usePunchCard } from "@/features/punch"
import { QuickActionsSection } from "@/features/quick-actions"
import { usePermissions } from "@/lib/access-control"
import { authClient } from "@/lib/auth-client"

export default function MainHomeRoute() {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const { data: session } = authClient.useSession()
  const punchCard = usePunchCard()
  const todaySchedule = useTodayScheduleQuery(session?.user?.id)
  const { refetch: refetchPermissions, isRefetching } = usePermissions()

  const userName = session?.user?.name
  const employeeId = session?.user?.id
    ? session.user.id.slice(0, 8).toUpperCase()
    : "—"

  return (
    <View testID="main-home-screen" className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none" className="bg-bg">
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
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom:
            TAB_ROUTES.length > 1
              ? insets.bottom + 96
              : Math.max(insets.bottom, 16) + 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            testID="home-refresh-control"
            refreshing={isRefetching}
            onRefresh={() => {
              void refetchPermissions()
            }}
          />
        }
      >
        <PunchCard
          cardState={punchCard}
          dayStatus={
            todaySchedule.data
              ? {
                  dayType: todaySchedule.data.dayType,
                  holidayName:
                    todaySchedule.data.holidayName ??
                    todaySchedule.data.overrideReason ??
                    null,
                }
              : null
          }
        />

        <UpcomingHolidayCard />

        <QuickActionsSection />

        <LocationPermissionSheet {...punchCard.locationSheetProps} />
      </ScrollView>
    </View>
  )
}
