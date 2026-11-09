import { HasPermission } from "@/lib/access-control"
import { getCountryByPhone } from "@krew/infra/phoneNumber"
import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Notice } from "@krew/ui-native/components/notice"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { Linking, ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useEmployeeDetail } from "../hooks/use-employee-detail"
import type { EmployeeDetailScreenProps } from "../types"
import { ArchiveEmployeeSheet } from "./archive-employee-sheet"
import { EditEmployeeSheet } from "./edit-employee-sheet"
import { EmployeeActionMenu } from "./employee-action-menu"
import { RestoreEmployeeAlert } from "./restore-employee-alert"

export function EmployeeDetailScreen(props: EmployeeDetailScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()

  const {
    employee,
    departmentName,
    designationName,
    roleName,
    isArchived,
    editOpen,
    setEditOpen,
    archiveOpen,
    setArchiveOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    handleBackPress,
    handleEditPress,
    handleArchivePress,
    handleRestorePress,
    isLoading,
    error,
    refetch,
  } = useEmployeeDetail(props)

  const archivedAt = employee?.archivedAt
  const employeeRemark = employee?.remark
  const phoneNumber = employee?.phoneNumber
  const email = employee?.email
  const phoneCountry = getCountryByPhone(phoneNumber)

  const archivedDateText = React.useMemo(() => {
    if (!archivedAt) return ""
    return `${t("employee.detail.archived")}: ${new Date(
      archivedAt
    ).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    })}`
  }, [archivedAt, t])

  const archivedDescription = React.useMemo(() => {
    if (!archivedDateText) return ""
    return employeeRemark
      ? `${archivedDateText} • ${t("employee.detail.remark")}: ${employeeRemark}`
      : archivedDateText
  }, [archivedDateText, employeeRemark, t])

  const handlePhoneCall = React.useCallback(async () => {
    if (!phoneNumber) return
    const cleanPhone = phoneNumber.replace(/[^\d+]/g, "")
    const url = `tel:${cleanPhone}`
    const supported = await Linking.canOpenURL(url).catch(() => false)
    if (supported) {
      await Linking.openURL(url).catch(() => {})
    }
  }, [phoneNumber])

  const handleEmailPress = React.useCallback(async () => {
    if (!email) return
    const url = `mailto:${email}`
    const supported = await Linking.canOpenURL(url).catch(() => false)
    if (supported) {
      await Linking.openURL(url).catch(() => {})
    }
  }, [email])

  return (
    <View className="flex-1 bg-bg" testID="employee-detail-screen">
      <Header topInset={insets.top} background="none">
        <Header.BackButton
          onPress={handleBackPress}
          testID="employee-detail-back-button"
        />

        <Header.Content>
          <Header.Title>
            {employee?.name ?? t("employee.detail.title")}
          </Header.Title>
        </Header.Content>

        <Header.Actions>
          {isArchived && employee ? (
            <HasPermission
              resource="employees"
              action="archive"
              fallback={null}
            >
              <Header.Action
                icon="ArrowsClockwise"
                accessibilityLabel={t("common.actions.restore")}
                onPress={() => handleRestorePress(employee)}
                testID="employee-detail-restore-btn"
              />
            </HasPermission>
          ) : employee ? (
            <EmployeeActionMenu
              employee={employee}
              onEditPress={() => handleEditPress(employee)}
              onArchivePress={() => handleArchivePress(employee)}
              trigger={
                <Header.Action
                  icon="DotsThreeVertical"
                  accessibilityLabel={t("employee.table.actions")}
                  testID="employee-detail-actions-button"
                />
              }
            />
          ) : null}
        </Header.Actions>
      </Header>

      {isLoading && !employee ? (
        <View className="p-4 gap-4" testID="employee-detail-loading">
          <Skeleton className="h-32 w-full rounded-card" />
          <Skeleton className="h-44 w-full rounded-card" />
          <Skeleton className="h-44 w-full rounded-card" />
        </View>
      ) : error || !employee ? (
        <View
          className="flex-1 items-center justify-center px-4 py-6"
          testID="employee-detail-error"
        >
          <Typography variant="heading-20" color="text">
            {t("employee.notFound.title")}
          </Typography>
          <Typography
            variant="body-14"
            color="text-muted"
            className="mt-1 text-center"
          >
            {error instanceof Error
              ? error.message
              : t("employee.notFound.description")}
          </Typography>
          <Button
            variant="primary"
            size="md"
            onPress={() => refetch()}
            className="mt-6"
            testID="employee-detail-retry-btn"
          >
            <Button.Label>{t("common.actions.retry")}</Button.Label>
          </Button>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            padding: 16,
            gap: 16,
            paddingBottom: insets.bottom + 24,
          }}
          showsVerticalScrollIndicator={false}
          testID="employee-detail-content"
        >
          {isArchived && (
            <Notice
              variant="danger"
              title={t("employee.status.archived")}
              description={archivedDescription}
              testID="employee-archived-notice"
            />
          )}

          <View className="flex-row items-center p-4 bg-surface rounded-card border border-border">
            <Avatar size="lg" src={employee.image} name={employee.name} />
            <View className="flex-1 ml-3.5 justify-center">
              <View className="flex-row items-center gap-2">
                <Typography
                  variant="heading-20"
                  color="text"
                  className="font-semibold"
                  numberOfLines={1}
                >
                  {employee.name}
                </Typography>
                <Badge variant={isArchived ? "danger" : "success"}>
                  <Badge.Label>
                    {isArchived
                      ? t("employee.status.archived")
                      : t("employee.status.active")}
                  </Badge.Label>
                </Badge>
              </View>
              <Typography
                variant="body-14"
                color="text-muted"
                className="mt-0.5"
                numberOfLines={1}
              >
                {designationName ?? t("employee.table.noDesignation")}
              </Typography>
            </View>
          </View>

          <Card testID="employee-contact-info-card">
            <Card.Header>
              <Card.Title>{t("employee.detail.personalInfo")}</Card.Title>
            </Card.Header>
            <Card.Content className="gap-3">
              <Button
                variant="ghost"
                accessibilityRole="link"
                accessibilityLabel={`${t("employee.create.phoneLabel")}: ${employee.phoneNumber}`}
                onPress={handlePhoneCall}
                className="p-0 h-auto min-h-0 justify-start items-start"
                testID="employee-detail-phone-btn"
              >
                <Typography variant="caption-12" color="text-muted">
                  {t("employee.create.phoneLabel")}
                </Typography>
                <View className="flex-row items-center gap-1.5 mt-0.5">
                  {phoneCountry?.flag ? (
                    <Typography variant="body-14-medium">
                      {phoneCountry.flag}
                    </Typography>
                  ) : null}
                  <Typography variant="body-14-medium" color="brand">
                    {employee.phoneNumber}
                  </Typography>
                </View>
              </Button>

              <Button
                variant="ghost"
                accessibilityRole="link"
                accessibilityLabel={`${t("employee.create.emailLabel")}: ${employee.email}`}
                onPress={handleEmailPress}
                className="p-0 h-auto min-h-0 justify-start items-start"
                testID="employee-detail-email-btn"
              >
                <Typography variant="caption-12" color="text-muted">
                  {t("employee.create.emailLabel")}
                </Typography>
                <Typography
                  variant="body-14-medium"
                  color="brand"
                  className="mt-0.5"
                >
                  {employee.email}
                </Typography>
              </Button>
            </Card.Content>
          </Card>

          <Card testID="employee-work-info-card">
            <Card.Header>
              <Card.Title>{t("employee.detail.workInfo")}</Card.Title>
            </Card.Header>
            <Card.Content className="gap-3">
              <View>
                <Typography variant="caption-12" color="text-muted">
                  {t("employee.table.department")}
                </Typography>
                <Typography
                  variant="body-14-medium"
                  color="text"
                  className="mt-0.5"
                >
                  {departmentName ?? t("employee.table.noDepartment")}
                </Typography>
              </View>
              <View>
                <Typography variant="caption-12" color="text-muted">
                  {t("employee.table.designation")}
                </Typography>
                <Typography
                  variant="body-14-medium"
                  color="text"
                  className="mt-0.5"
                >
                  {designationName ?? t("employee.table.noDesignation")}
                </Typography>
              </View>
              <View>
                <Typography variant="caption-12" color="text-muted">
                  {t("employee.table.role")}
                </Typography>
                <Typography
                  variant="body-14-medium"
                  color="text"
                  className="mt-0.5"
                >
                  {roleName ?? employee.roleId}
                </Typography>
              </View>
              <View>
                <Typography variant="caption-12" color="text-muted">
                  {t("employee.detail.joined")}
                </Typography>
                <Typography
                  variant="body-14-medium"
                  color="text"
                  className="mt-0.5"
                >
                  {new Date(employee.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </Typography>
              </View>
            </Card.Content>
          </Card>
        </ScrollView>
      )}

      <ArchiveEmployeeSheet
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        employee={employee ?? null}
        onSuccess={() => void refetch()}
      />

      <EditEmployeeSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        employee={employee ?? null}
        onSuccess={() => void refetch()}
      />

      <RestoreEmployeeAlert
        open={restoreAlertOpen}
        onOpenChange={setRestoreAlertOpen}
        employee={employee ?? null}
        onSuccess={() => void refetch()}
      />
    </View>
  )
}
