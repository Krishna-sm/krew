"use client"

import { useT } from "@krew/locals/client"
import { Notice } from "@krew/ui/components/notice"

export function RolesForbiddenNotice() {
  const { t } = useT()

  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-md">
        <Notice
          variant="danger"
          title={t("role.forbidden.title")}
          description={t("role.forbidden.description")}
        />
      </div>
    </div>
  )
}
