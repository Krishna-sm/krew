import type { RuleSet } from "@krew/contracts-access-control"

interface ActorRole {
  id: string
  name: string
}

interface ActorIdentity {
  userId: string
  role: ActorRole
}

export type Actor =
  | (ActorIdentity & { locked: true })
  | (ActorIdentity & { locked: false; rules: RuleSet })
