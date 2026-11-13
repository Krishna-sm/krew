import type { MeResponse } from "@krew/contracts-access-control"
import { expectTypeOf } from "vitest"

import {
  createAccessControlClient,
  type AccessControlClient,
  type UsePermissionsResult,
} from "./index"

const client = createAccessControlClient({
  fetchMe: async () => ({}) as MeResponse,
})

const { usePermissions, HasPermission } = client

expectTypeOf(client).toMatchTypeOf<AccessControlClient>()
expectTypeOf(usePermissions()).toMatchTypeOf<UsePermissionsResult>()

const { hasPermission } = usePermissions()

// Valid calls compile cleanly
hasPermission("departments", "view")
hasPermission("departments", "create")
hasPermission("roles", "view")
hasPermission("roles", "edit")

// @ts-expect-error departments has no claim action
hasPermission("departments", "claim")

// @ts-expect-error archive belongs to departments, not roles
;<HasPermission resource="roles" action="archive" fallback={null}>
  child
</HasPermission>

// @ts-expect-error fallback is a required prop
;<HasPermission resource="departments" action="create">
  child
</HasPermission>

// Valid component usage compiles cleanly
;<HasPermission resource="departments" action="create" fallback={null}>
  <div>child</div>
</HasPermission>
