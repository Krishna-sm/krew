import { expectTypeOf } from "vitest"
import { scopesOf, type Action, type Predicate, type Resource } from "./index"

expectTypeOf<Resource>().toEqualTypeOf<
  "departments" | "designations" | "employees" | "roles"
>()
expectTypeOf<Action<"employees">>().toEqualTypeOf<
  "view" | "create" | "edit" | "archive"
>()
expectTypeOf<Action<"roles">>().toEqualTypeOf<"view" | "edit">()
expectTypeOf<Action<"designations">>().toEqualTypeOf<
  "view" | "create" | "edit" | "archive"
>()
expectTypeOf<Action<"departments">>().toEqualTypeOf<
  "view" | "create" | "edit" | "archive" | "transfer_members"
>()

expectTypeOf<Predicate<"departments">>().toEqualTypeOf<"all">()
expectTypeOf<Predicate<"designations">>().toEqualTypeOf<"all">()
expectTypeOf<Predicate<"employees">>().toEqualTypeOf<"all">()
expectTypeOf<Predicate<"roles">>().toEqualTypeOf<"all">()

// @ts-expect-error departments has no claim action
scopesOf({}, "departments", "claim")

// @ts-expect-error archive belongs to departments, not roles
scopesOf({}, "roles", "archive")
