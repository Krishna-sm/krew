import type { Database } from "@krew/db"
import { createUserModule } from "@krew/feature-user/server"
import { traced } from "@krew/infra/o11y"

/** Every service the controllers use, each wrapped in a span per method call. */
export const createServices = ({ db }: { db: Database }) => {
  const userModule = createUserModule(db)

  return {
    users: traced(userModule.users, "UserService"),
  }
}

export type Services = ReturnType<typeof createServices>
