# Centralized Date & Time Infrastructure Specification (`@krew/infra/date`)

> **RFC / Engineering Architecture Plan**  
> **Tracking Issue:** [#251](https://github.com/Krishna-sm/krew/issues/251) · **Related Specification:** [#252](https://github.com/Krishna-sm/krew/issues/252) (`docs/holiday-master-spec.md`)  
> **Underlying Engine:** `date-fns` (v4) + Standardized ISO-8601 Patterns

---

## 1. Executive Summary & Problem Definition

### 1.1 The Problem in Krew Today

Across the Krew monorepo (`apps/api`, `apps/web`, `apps/mobile`, `packages/db`, and `packages/contracts/shift`), date and time handling is currently fragmented across multiple ad-hoc approaches:

1. **Timezone Boundary Drift (The UTC Midnight Trap):** Converting plain calendar dates using `new Date("2026-11-08")` or `new Date(Date.UTC(...))` causes date shifting when evaluated in different timezones (e.g., UTC vs IST +05:30). An employee clocking in between 12:00 AM and 5:30 AM IST risks having their attendance or calendar day resolved to the previous calendar day.
2. **Format Fragmentation (Multiple Inconsistent Patterns):** Several packages and components define duplicate regular expressions (e.g., `/^\d{4}-\d{2}-\d{2}$/`), manual string splitting (`monthStr.split("-")`), and inconsistent date presentation formats across tables, forms, and cards.
3. **Database vs Contract Disparity:** PostgreSQL `date`, `time`, and `timestamp with time zone` lack a canonical type-safe serialization bridge to TypeScript domain entities and Zod contract schemas.
4. **Leap Year & Month Boundary Failures:** Naive string manipulation fails on edge cases like February 29 leap years, 30/31 day transitions, and 5-Saturday months ($\lceil \text{dayOfMonth} / 7 \rceil$).

### 1.2 Industry Best-Practice Principles

To eliminate date bugs forever, Krew adopts the **Industry Standard Date Architecture** (patterned after modern Temporal API and Martin Fowler's Time Patterns):

- **Principle 1: Separation of Plain Calendar Date vs Physical Timestamp.**
  - _Plain Calendar Date (`IsoDateString`)_: A calendar day (`yyyy-MM-dd`) has no time, no timezone, and no DST offset. A holiday on Nov 8 is Nov 8 everywhere.
  - _Point-in-Time Instant (`IsoTimestampString`)_: An absolute point on the universal timeline stored in UTC with timezone offset (`yyyy-MM-dd'T'HH:mm:ss.SSSXXX`).
  - _Time of Day (`IsoTimeString`)_: A 24-hour wall-clock time (`HH:mm:ss` / `HH:mm`) independent of date.
- **Principle 2: Zero Ad-Hoc Format Strings.**
  - Arbitrary format strings (`"MM/dd/yyyy"`, `"YYYY-MM-DD"`, `"DD-MM-YYYY"`) are completely forbidden in feature code.
  - Formats are locked into canonical constants and typed helper functions.
- **Principle 3: Direct Schema Exports (No Redundant Re-declarations).**
  - Schemas are imported and used directly (`isoDateSchema`, `isoTimeSchema`, `yearMonthSchema`, `isoTimestampSchema`) across contracts and APIs without creating duplicate aliases like `dateStringSchema = isoDateSchema`.
- **Principle 4: Centralized Engine (`date-fns`).**
  - All date math, formatting, parsing, and comparisons leverage `date-fns` v4 via a centralized facade in `@krew/infra/date`.

### 1.3 Database Storage Rationale: `timestamptz` vs `date` vs `time` (Why NOT store everything as timestamps?)

A critical architectural question in database design is: **"Why don't we store everything as `TIMESTAMP` in the database?"**

In enterprise HRMS, payroll, and scheduling systems, there are three fundamentally different concepts:

| Concept                                      | What It Is                                                                                            | Postgres Column Type                       | TypeScript Representation                            | Real-World Example in Krew                                                                      |
| :------------------------------------------- | :---------------------------------------------------------------------------------------------------- | :----------------------------------------- | :--------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| **Point-in-Time Instant** (Real-World Event) | An absolute moment on the universal timeline that happened at a single physical instant across Earth. | `TIMESTAMP WITH TIME ZONE` (`timestamptz`) | `IsoTimestampString` (ISO-8601 UTC string) or `Date` | Fingerprint punch at `09:02:15 AM`, `created_at`, `updated_at`, `approved_at`, `clocked_out_at` |
| **Civil Calendar Day** (Business Date)       | A 24-hour civil day on a wall calendar. It has **no time of day** and **no timezone**.                | `DATE` (4-byte native Postgres date)       | `IsoDateString` (`yyyy-MM-dd`)                       | Republic Day (`2026-01-26`), Day Off (`2026-11-08`), Leave Day (`2026-12-25`)                   |
| **Wall-Clock Time** (Recurring Schedule)     | A time of day on a 24-hour clock, independent of any specific year, month, or calendar date.          | `TIME` (8-byte native Postgres time)       | `IsoTimeString` (`HH:mm:ss`)                         | General Shift Start (`09:30:00`), Shift End (`18:30:00`)                                        |

#### Why Storing Calendar Dates as Timestamps is an Industry Anti-Pattern (Root Cause of Issue #251):

1. **The UTC Midnight Drift (12:00 AM – 5:30 AM IST Bug):**
   - If a holiday is stored as a timestamp `2026-11-08T00:00:00Z`:
   - In India (IST = UTC + 5:30), that timestamp evaluates to `2026-11-08 05:30:00 AM`.
   - If an employee checks in at **1:00 AM IST on Nov 8**, the current UTC time is `2026-11-07 19:30:00 UTC` (Nov 7!).
   - A query comparing current time against the stored timestamp evaluates to **yesterday**, failing holiday resolution and marking the employee absent or unscheduled!
   - In the US (PST = UTC - 8), `2026-11-08T00:00:00Z` is `2026-11-07 16:00:00` (4:00 PM the previous day!).
2. **Daylight Saving Time (DST) Jumps:**
   - Adding 24 hours to a timestamp across a DST transition results in 23 hours or 25 hours, shifting the date to `23:00:00` on the prior day or `01:00:00` on the next day.
3. **Why String (`IsoDateString`) in TypeScript Runtime?**
   - In Postgres, the column is a native, highly optimized 4-byte `DATE` (not varchar/text).
   - But in JavaScript, the native `Date` object **cannot represent a date without a time and a timezone**. A JS `Date` is always milliseconds since epoch.
   - If Drizzle or our services parse `2026-11-08` into a JS `Date`, it immediately binds it to local or UTC midnight, reintroducing timezone drift.
   - Therefore, the industry standard (Stripe, Temporal API, date-fns) is:
     - **Database storage:** Native Postgres `DATE` for calendar days, `TIME` for schedules, and `TIMESTAMPTZ` for events.
     - **API & Domain layer:** Strict `IsoDateString` (`"2026-11-13"`) and `IsoTimeString` (`"09:30:00"`).
     - **Events/Audit:** Strict `timestamptz` with `IsoTimestampString`.

---

## 2. Fixed Date & Time Pattern Standards (Single Source of Truth)

We strictly fix exactly **two layers** of date/time patterns across the entire monorepo:

### 2.1 Layer 1: Canonical Machine / Wire Formats (Storage, APIs & Contracts)

| Pattern Constant              | Token Pattern                  | Example                    | Primary Monorepo Usage                                                  |
| :---------------------------- | :----------------------------- | :------------------------- | :---------------------------------------------------------------------- |
| `DATE_PATTERN.ISO_DATE`       | `yyyy-MM-dd`                   | `2026-11-13`               | DB `date` columns, API route params, Shift/Holiday keys, Calendar grids |
| `DATE_PATTERN.ISO_TIME`       | `HH:mm:ss`                     | `09:30:00`                 | DB `time` columns, standard shift start/end times in contracts          |
| `DATE_PATTERN.ISO_TIME_SHORT` | `HH:mm`                        | `09:30`                    | Form input fields, concise UI schedule pickers                          |
| `DATE_PATTERN.ISO_MONTH`      | `yyyy-MM`                      | `2026-11`                  | API monthly calendar queries (`?month=2026-11`), timesheet filters      |
| `DATE_PATTERN.ISO_TIMESTAMP`  | `yyyy-MM-dd'T'HH:mm:ss.SSSXXX` | `2026-11-13T10:46:02.000Z` | DB `timestamptz` (`createdAt`, `updatedAt`, `punchedAt`), audit trails  |

### 2.2 Layer 2: Canonical Presentation Formats (Web & Mobile UI)

No arbitrary UI formats. All displays must use one of these locked standard patterns:

| Display Constant                 | Token Pattern          | Example                 | Monorepo Usage                                                   |
| :------------------------------- | :--------------------- | :---------------------- | :--------------------------------------------------------------- |
| `DISPLAY_PATTERN.DATE`           | `dd MMM yyyy`          | `13 Nov 2026`           | Standard date display in tables, employee profile, cards, badges |
| `DISPLAY_PATTERN.TIME`           | `hh:mm a`              | `09:30 AM`              | Punch times, shift start/end display                             |
| `DISPLAY_PATTERN.DATE_TIME`      | `dd MMM yyyy, hh:mm a` | `13 Nov 2026, 09:30 AM` | Audit timestamps, punch in/out history, system logs              |
| `DISPLAY_PATTERN.MONTH_YEAR`     | `MMMM yyyy`            | `November 2026`         | Calendar headers, payroll month titles                           |
| `DISPLAY_PATTERN.DAY_DATE`       | `EEE, dd MMM yyyy`     | `Fri, 13 Nov 2026`      | Day override dialogs, holiday announcement banners               |
| `DISPLAY_PATTERN.SHORT_DAY_DATE` | `EEE, dd MMM`          | `Fri, 13 Nov`           | Mobile schedule cards, attendance calendar chips                 |

---

## 3. Architecture of `@krew/infra/date`

```mermaid
flowchart TD
    subgraph CoreEngine["@krew/infra/date (date-fns engine)"]
        Constants["constants.ts\n(Locked Pattern Tokens)"]
        Types["types.ts\n(Branded Nominal Types)"]
        Schemas["schemas.ts\n(Direct Zod Schemas)"]
        Calendar["calendar.ts\n(Plain Date Operations & Week-Offs)"]
        Time["time.ts\n(24h Time Math & Conversions)"]
        Format["format.ts\n(Locked UI Display Formatters)"]
        Timestamp["timestamp.ts\n(UTC Instants & Epoch Bridges)"]
    end

    Contracts["@krew/contracts-* (Shift, Holiday, Attendance)"] --> CoreEngine
    DB["packages/db (Drizzle Schemas & Types)"] --> CoreEngine
    Backend["packages/features/* & apps/api"] --> CoreEngine
    Frontend["apps/web & apps/mobile & packages/ui*"] --> CoreEngine
```

### 3.1 Directory Structure

```text
packages/infra/src/date/
├── index.ts               # Public barrel exports (Direct schemas and helpers)
├── constants.ts           # DATE_PATTERN, DISPLAY_PATTERN, REGEXes, WEEKDAY_NAMES
├── types.ts               # IsoDateString, IsoTimeString, YearMonthString, etc.
├── schemas.ts             # Direct Zod schemas (isoDateSchema, isoTimeSchema, etc.)
├── calendar.ts            # Plain date arithmetic, occurrence calculations, month bounds
├── time.ts                # Time math, minutes-since-midnight, time comparison
├── timestamp.ts           # UTC timestamp parsing, serialization, and epoch interop
├── format.ts              # Canonical display formatters
└── date.test.ts           # Comprehensive test suite covering boundaries & timezones
```

### 3.2 Nominal Branded Types (`types.ts`)

To prevent passing raw unvalidated strings into date operations:

```ts
declare const Brand: unique symbol
export type Brand<T, B> = T & { readonly [Brand]: B }

export type IsoDateString = Brand<string, "IsoDateString"> // e.g. "2026-11-13"
export type IsoTimeString = Brand<string, "IsoTimeString"> // e.g. "09:30:00"
export type IsoTimeShortString = Brand<string, "IsoTimeShortString"> // e.g. "09:30"
export type YearMonthString = Brand<string, "YearMonthString"> // e.g. "2026-11"
export type IsoTimestampString = Brand<string, "IsoTimestampString"> // e.g. "2026-11-13T10:46:02.000Z"
```

### 3.3 Direct Zod Schemas (`schemas.ts`)

Validates both syntax (regex) AND calendar semantics (e.g. rejecting `2026-02-30` or `2026-11-31`), with direct exports (no alias re-declarations):

```ts
import { isValid, parse, format } from "date-fns"
import { z } from "zod"

import { DATE_PATTERN, REGEX } from "./constants"
import type {
  IsoDateString,
  IsoTimeString,
  YearMonthString,
  IsoTimestampString,
} from "./types"

export const isoDateSchema = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_DATE,
    `Invalid date format. Expected ${DATE_PATTERN.ISO_DATE}`
  )
  .refine(
    (val) => {
      const parsed = parse(val, DATE_PATTERN.ISO_DATE, new Date(2000, 0, 1))
      return isValid(parsed) && val === format(parsed, DATE_PATTERN.ISO_DATE)
    },
    { message: "Invalid calendar date" }
  )
  .transform((val) => val as IsoDateString)

export const isoTimeSchema = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_TIME,
    `Invalid time format. Expected ${DATE_PATTERN.ISO_TIME} or ${DATE_PATTERN.ISO_TIME_SHORT}`
  )
  .transform((val) => (val.length === 5 ? `${val}:00` : val) as IsoTimeString)

export const yearMonthSchema = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_MONTH,
    `Invalid month format. Expected ${DATE_PATTERN.ISO_MONTH}`
  )
  .transform((val) => val as YearMonthString)

export const isoTimestampSchema = z
  .string()
  .trim()
  .regex(
    REGEX.ISO_TIMESTAMP,
    `Invalid timestamp format. Expected ISO-8601 UTC timestamp`
  )
  .transform((val) => val as IsoTimestampString)
```

### 3.4 Direct Schema Usage Across Contracts

No alias wrapping like `export const dateStringSchema = isoDateSchema`. Instead, contracts directly export or consume them:

```ts
// packages/contracts/shift/src/index.ts
export { isoDateSchema, isoTimeSchema, yearMonthSchema } from "@krew/infra/date"

export const dayOverrideInputSchema = z.object({
  date: isoDateSchema,
  isOff: z.boolean().default(false),
  overrideWorkMode: workModeSchema.nullable().optional(),
  overrideStartTime: isoTimeSchema.nullable().optional(),
  overrideEndTime: isoTimeSchema.nullable().optional(),
  reason: z.string().trim().min(3).max(500),
})
```

---

## 4. Implementation Checklist & Rollout Plan

### Phase 1: Core Infra Primitives (`packages/infra`)

- [ ] Add `date-fns: "^4.1.0"` to root `package.json` Bun catalog and `packages/infra/package.json`.
- [ ] Run `bun run check:deps` to verify catalog compliance.
- [ ] Implement `packages/infra/src/date/`:
  - `constants.ts` (fixed date and display patterns, regexes).
  - `types.ts` (nominal branded types).
  - `schemas.ts` (direct Zod schemas with calendar semantic validation).
  - `calendar.ts` (pure calendar date math, week occurrences, days in month).
  - `time.ts` (24h time math, minute converters).
  - `timestamp.ts` (UTC instant serialization).
  - `format.ts` (locked UI display helpers).
  - `index.ts` (public exports).
- [ ] Export `"./date": "./src/date/index.ts"` in `packages/infra/package.json`.
- [ ] Write exhaustive test suite in `packages/infra/src/date/date.test.ts` (leap years, 5-week months, midnight boundaries).
- [ ] Run `bun run --cwd packages/infra test` and ensure all tests pass.

### Phase 2: Contracts Migration (`packages/contracts/shift`)

- [ ] Update `packages/contracts/shift/src/index.ts` to directly use `isoDateSchema`, `isoTimeSchema`, and `yearMonthSchema` from `@krew/infra/date`.
- [ ] Remove local redundant regexes and schema definitions.
- [ ] Run `bun run --cwd packages/contracts/shift typecheck`.

### Phase 3: Service & Backend Migration (`packages/features/shift`, `apps/api`)

- [ ] Refactor `ShiftService.resolveEmployeeDay` in `packages/features/shift/server/services/shift-service.ts` to use `getDayOfWeek`, `getNthWeekdayOccurrence`.
- [ ] Refactor `ShiftService.getEmployeeCalendar` to use `getDaysInMonth`.
- [ ] Run shift unit tests: `bun run --cwd packages/features/shift test`.

### Phase 4: Shared UI & Frontend Migration (`packages/ui-shared`, `apps/web`, `apps/mobile`)

- [ ] Update `packages/ui-shared/src/calendar/date.ts` to delegate to `@krew/infra/date`.
- [ ] Migrate `apps/web` shift and calendar dialogs to use `formatDisplayDate` and `formatDisplayTime`.
- [ ] Ensure `packages/ui` date-picker and `packages/ui-native` date-picker align strictly with `IsoDateString`.

### Phase 5: Verification & Quality Gate

- [ ] Run `bun run format:check`
- [ ] Run `bun run check:deps`
- [ ] Run `bun run lint`
- [ ] Run `bun run typecheck`
- [ ] Run `bun run test`
- [ ] Run `bun run verify`
