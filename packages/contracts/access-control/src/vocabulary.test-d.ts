import { expectTypeOf } from "vitest"

import { scopesOf, type Action, type Predicate, type Resource } from "./index"

expectTypeOf<Resource>().toEqualTypeOf<
  "departments" | "designations" | "employees" | "holidays" | "roles"
>()
expectTypeOf<Action<"holidays">>().toEqualTypeOf<
  "view" | "create" | "edit" | "delete"
>()
expectTypeOf<Action<"employees">>().toEqualTypeOf<
  "view" | "create" | "edit" | "archive" | "delete"
>()
expectTypeOf<Action<"roles">>().toEqualTypeOf<"view" | "edit" | "delete">()
expectTypeOf<Action<"designations">>().toEqualTypeOf<
  "view" | "create" | "edit" | "archive" | "delete"
>()
expectTypeOf<Action<"departments">>().toEqualTypeOf<
  "view" | "create" | "edit" | "archive" | "transfer_members" | "delete"
>()

expectTypeOf<Predicate<"departments">>().toEqualTypeOf<"all">()
expectTypeOf<Predicate<"designations">>().toEqualTypeOf<"all">()
expectTypeOf<Predicate<"employees">>().toEqualTypeOf<"all">()
expectTypeOf<Predicate<"holidays">>().toEqualTypeOf<"all">()
expectTypeOf<Predicate<"roles">>().toEqualTypeOf<"all">()

// @ts-expect-error departments has no claim action
scopesOf({}, "departments", "claim")

// @ts-expect-error archive belongs to departments, not roles
scopesOf({}, "roles", "archive")
