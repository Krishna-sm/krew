import { HasPermission } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Notice } from "@krew/ui-native/components/notice"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useEmployeeDetail } from "../hooks/use-employee-detail"
import type { EmployeeDetailScreenProps } from "../types"
import { ArchiveEmployeeSheet } from "./archive-employee-sheet"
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
          {!isArchived && employee ? (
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
            paddingBottom: insets.bottom + 96,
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

          {/* Profile Hero Section */}
          <View className="items-center justify-center p-6 bg-surface rounded-card border border-border">
            <Avatar size="lg" src={employee.image} name={employee.name} />
            <Typography
              variant="heading-20"
              color="text"
              className="mt-3 font-semibold text-center"
            >
              {employee.name}
            </Typography>
            <Typography
              variant="body-14"
              color="text-muted"
              className="mt-0.5 text-center"
            >
              {designationName ?? t("employee.table.noDesignation")}
            </Typography>
            <View className="mt-2.5 flex-row items-center gap-2">
              <Badge variant={isArchived ? "danger" : "success"}>
                <Badge.Label>
                  {isArchived
                    ? t("employee.status.archived")
                    : t("employee.status.active")}
                </Badge.Label>
              </Badge>
            </View>
          </View>

          {/* Contact Information */}
          <Card testID="employee-contact-info-card">
            <Card.Header>
              <Card.Title>{t("employee.detail.personalInfo")}</Card.Title>
            </Card.Header>
            <Card.Content className="gap-3">
              <View>
                <Typography variant="caption-12" color="text-muted">
                  {t("employee.create.phoneLabel")}
                </Typography>
                <Typography
                  variant="body-14-medium"
                  color="text"
                  className="mt-0.5"
                >
                  {employee.phoneNumber}
                </Typography>
              </View>
              <View>
                <Typography variant="caption-12" color="text-muted">
                  {t("employee.create.emailLabel")}
                </Typography>
                <Typography
                  variant="body-14-medium"
                  color="text"
                  className="mt-0.5"
                >
                  {employee.email}
                </Typography>
              </View>
            </Card.Content>
          </Card>

          {/* Organizational Information */}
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

          {/* Bottom Actions */}
          <View className="mt-2">
            {isArchived ? (
              <HasPermission
                resource="employees"
                action="archive"
                fallback={null}
              >
                <Button
                  variant="primary"
                  size="lg"
                  onPress={() => handleRestorePress(employee)}
                  testID="employee-detail-restore-btn"
                  className="w-full flex-row items-center justify-center gap-2"
                >
                  <Icon name="ArrowsClockwise" size={20} color="surface" />
                  <Button.Label>{t("common.actions.restore")}</Button.Label>
                </Button>
              </HasPermission>
            ) : (
              <View className="flex-row gap-3">
                <HasPermission
                  resource="employees"
                  action="edit"
                  fallback={null}
                >
                  <Button
                    variant="secondary"
                    size="lg"
                    className="flex-1"
                    onPress={() => handleEditPress(employee)}
                    testID="employee-detail-edit-btn"
                  >
                    <Button.Label>{t("common.actions.edit")}</Button.Label>
                  </Button>
                </HasPermission>

                <HasPermission
                  resource="employees"
                  action="archive"
                  fallback={null}
                >
                  <Button
                    variant="destructive"
                    size="lg"
                    className="flex-1"
                    onPress={() => handleArchivePress(employee)}
                    testID="employee-detail-archive-btn"
                  >
                    <Button.Label>{t("common.actions.archive")}</Button.Label>
                  </Button>
                </HasPermission>
              </View>
            )}
          </View>
        </ScrollView>
      )}

      <ArchiveEmployeeSheet
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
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
