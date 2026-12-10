import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import * as React from "react"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { ReportingManagerCard } from "@/features/settings"
import { usePermissions } from "@/lib/access-control"
import { authClient } from "@/lib/auth-client"

export default function ProfileViewRoute() {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const { data: session } = authClient.useSession()
  const { user: meUser, isLoading: isMeLoading } = usePermissions()
  const [activeTab, setActiveTab] = React.useState<"overview" | "activity">(
    "overview"
  )

  const user = session?.user
  const displayName = user?.name ?? meUser?.name
  const displayEmail = user?.email ?? meUser?.email
  const displayPhone = user?.phoneNumber ?? meUser?.phoneNumber
  const stats = {
    attendance: "98%",
    leavesLeft: 12,
    kudos: 8,
  }

  return (
    <View testID="profile-view-screen" className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none" className="bg-bg">
        <Header.BackButton
          onPress={() => router.back()}
          accessibilityLabel={t("common.actions.back")}
          testID="profile-back-button"
        />
        <Header.Content>
          <Header.Title alignment="center">
            {t("common.profile.title")}
          </Header.Title>
        </Header.Content>
        <View className="h-10 w-10" />
      </Header>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: insets.bottom + 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between">
          <Avatar
            size="lg"
            name={user?.name ?? undefined}
            src={user?.image ?? undefined}
            decorative
          />

          <View className="ml-4 flex-1 flex-row items-center justify-around">
            <View className="items-center">
              <Typography
                variant="heading-20"
                color="text"
                className="font-semibold"
              >
                {stats.attendance}
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                {t("common.profile.attendance")}
              </Typography>
            </View>
            <View className="items-center">
              <Typography
                variant="heading-20"
                color="text"
                className="font-semibold"
              >
                {stats.leavesLeft}
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                {t("common.profile.leavesLeft")}
              </Typography>
            </View>
            <View className="items-center">
              <Typography
                variant="heading-20"
                color="text"
                className="font-semibold"
              >
                {stats.kudos}
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                {t("common.profile.kudos")}
              </Typography>
            </View>
          </View>
        </View>

        <View className="mt-4 gap-1">
          <Typography variant="body-14-medium" color="text">
            {displayName ?? t("common.profile.teamMember")}
          </Typography>
          {displayEmail ? (
            <Typography variant="caption-12" color="text-muted">
              {displayEmail}
            </Typography>
          ) : null}
          {displayPhone ? (
            <Typography variant="caption-12" color="text-muted">
              {displayPhone}
            </Typography>
          ) : null}
        </View>

        <View className="mt-6 flex-row border-b border-border">
          <Button
            variant="ghost"
            onPress={() => setActiveTab("overview")}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "overview" }}
            accessibilityLabel={t("common.profile.overview")}
            testID="profile-tab-overview"
            className={`flex-1 items-center rounded-none pb-3 ${
              activeTab === "overview" ? "border-b-2 border-brand" : ""
            }`}
            style={{ transform: [{ scale: 1 }] }}
          >
            <Typography
              variant="body-14-medium"
              color={activeTab === "overview" ? "text" : "text-muted"}
            >
              {t("common.profile.overview")}
            </Typography>
          </Button>
          <Button
            variant="ghost"
            onPress={() => setActiveTab("activity")}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "activity" }}
            accessibilityLabel={t("common.profile.activity")}
            testID="profile-tab-activity"
            className={`flex-1 items-center rounded-none pb-3 ${
              activeTab === "activity" ? "border-b-2 border-brand" : ""
            }`}
            style={{ transform: [{ scale: 1 }] }}
          >
            <Typography
              variant="body-14-medium"
              color={activeTab === "activity" ? "text" : "text-muted"}
            >
              {t("common.profile.activity")}
            </Typography>
          </Button>
        </View>

        {activeTab === "overview" ? (
          <View className="mt-6 gap-3">
            <Card padding="md">
              <View className="flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-chip border border-border bg-surface">
                  <Icon name="CalendarCheck" size={20} color="brand-text" />
                </View>
                <View className="flex-1">
                  <Typography variant="body-14-medium" color="text">
                    {t("common.profile.workSchedule")}
                  </Typography>
                  <Typography variant="caption-12" color="text-muted">
                    {t("common.profile.standardShift")}
                  </Typography>
                </View>
              </View>
            </Card>

            <Card padding="md">
              <View className="flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-chip border border-border bg-surface">
                  <Icon name="House" size={20} color="brand-text" />
                </View>
                <View className="flex-1">
                  <Typography variant="body-14-medium" color="text">
                    {t("common.profile.department")}
                  </Typography>
                  <Typography variant="caption-12" color="text-muted">
                    {t("common.profile.assignedTeam")}
                  </Typography>
                </View>
              </View>
            </Card>

            <ReportingManagerCard
              manager={meUser?.manager ?? null}
              isLoading={isMeLoading && !meUser}
              onPress={() => router.push("/settings/reporting-manager")}
            />
          </View>
        ) : (
          <View className="mt-8 items-center justify-center py-8">
            <Typography variant="body-14" color="text-muted">
              {t("common.status.notFound")}
            </Typography>
          </View>
        )}
      </ScrollView>
    </View>
  )
}
