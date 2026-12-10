# Holiday Master & Work-Week Calendar Specification

> Architecture, Database Schema, Business Rules, UI/UX Workflows & Implementation Plan for Managing Holidays, Weekend Patterns, and Special Day Leaves in Krew.  
> **Tracking Issue:** [#252](https://github.com/Krishna-sm/krew/issues/252) · **Related Issue:** [#251](https://github.com/Krishna-sm/krew/issues/251) (`@krew/infra/date`)

---

## 1. Executive Summary & Problem Context

In an internal HRMS (built for teams of 10–50 scaling to 200+), managing non-working days requires handling two fundamentally different concepts under one unified calendar engine:

1. **Recurring Weekly Offs (Hafte ke Offs):**
   - Standard 5-day work week (Saturday & Sunday Off).
   - Standard 6-day work week (Sunday only Off).
   - Banking / Corporate Alternate Saturdays (e.g., 2nd & 4th Saturday Off; 1st, 3rd, and 5th Saturday Working).
   - Custom Rotational Week-offs (e.g., Support or DevOps working weekends with Tuesday/Wednesday off).

2. **Special Day Leaves & Company Holidays (Kyu Chhuti Hai & Kinhe Milegi):**
   - **National / Mandatory Holidays:** Statutory holidays that apply to everyone without exception (e.g., Republic Day, Independence Day, Gandhi Jayanti).
   - **Gazetted Festivals:** Major cultural & religious celebrations (e.g., Diwali, Eid, Christmas, Holi).
   - **Company Special Days:** Organization-specific celebrations (e.g., Foundation Day, Annual Hackathon Recovery Day, Year-End Shut Down).
   - **Restricted / Floating Holidays (RH):** Optional holidays where employees choose a fixed quota (e.g., choose any 2 from 6 regional/cultural festivals like Chhath Puja, Karwa Chauth, Onam, Pongal).
   - **Ad-Hoc / Emergency Days:** Unexpected closures due to extreme weather (cyclones/heavy rains), civic curfews, or sudden government notifications.
   - **Context & Transparency ("Chhuti kyu hai"):** Every holiday must carry a clear description, reason, and instructions (e.g., "Offices closed; critical infrastructure on-call rotation active").

---

## 2. Core Concepts & Taxonomy

```mermaid
flowchart TD
    Cal["Company Work Calendar"] --> WO["1. Weekly Off Rules (Recurring)"]
    Cal --> Hol["2. Special Day Holidays (Date-Specific)"]

    WO --> W5["5-Day Week\n(Sat + Sun Off)"]
    WO --> W6["6-Day Week\n(Sun Only Off)"]
    WO --> WAlt["Alternate Saturdays\n(2nd & 4th Off)"]
    WO --> WCust["Department Custom\n(e.g., Tue + Wed Off)"]

    Hol --> HNat["National Mandatory\n(Statutory 3 Days)"]
    Hol --> HFest["Gazetted Festivals\n(Diwali, Eid, Christmas)"]
    Hol --> HComp["Company Special\n(Foundation Day, Offsite)"]
    Hol --> HRest["Restricted / Floating\n(Choose 2 of N)"]
    Hol --> HEmerg["Emergency / Ad-Hoc\n(Weather, Curfew)"]
```

### 2.1 Weekly Off Rule Definitions

| Work-Week Pattern          | `weeklyOffDays` (0=Sun, 6=Sat) | `alternateSaturdaysOff`   | Description                          |
| :------------------------- | :----------------------------- | :------------------------ | :----------------------------------- |
| **Standard 5-Day**         | `[0, 6]` (Sunday, Saturday)    | `[]` (All Saturdays off)  | Tech, Product, Executive standard.   |
| **Standard 6-Day**         | `[0]` (Sunday only)            | `[]` (All Saturdays work) | Operations, Field Sales standard.    |
| **2nd & 4th Saturday Off** | `[0]` (Sunday)                 | `[2, 4]` (2nd & 4th Sat)  | Indian corporate/banking standard.   |
| **1st, 3rd & 5th Sat Off** | `[0]` (Sunday)                 | `[1, 3, 5]`               | Custom manufacturing/plant standard. |
| **Rotational / Support**   | `[2, 3]` (Tuesday, Wednesday)  | `[]`                      | 24/7 Operations / Support shifts.    |

#### Calculating the Occurrence of a Saturday ($k$-th Saturday)

To determine if a given Saturday (e.g., Nov 14, 2026) is the 1st, 2nd, 3rd, 4th, or 5th Saturday of the month:
$$\text{occurrence} = \left\lceil \frac{\text{dayOfMonth}}{7} \right\rceil$$

- Days 1 to 7 $\rightarrow$ 1st Saturday (`Math.ceil(day / 7) = 1`)
- Days 8 to 14 $\rightarrow$ 2nd Saturday (`Math.ceil(day / 7) = 2`)
- Days 15 to 21 $\rightarrow$ 3rd Saturday (`Math.ceil(day / 7) = 3`)
- Days 22 to 28 $\rightarrow$ 4th Saturday (`Math.ceil(day / 7) = 4`)
- Days 29 to 31 $\rightarrow$ 5th Saturday (`Math.ceil(day / 7) = 5`)

---

### 2.2 Special Day Holidays: Attributes & Metadata ("Leave Kyu Hai")

Every entry in the Holiday Master is not just a date on the calendar; it is a rich business record answering **Why, For Whom, and Under What Conditions** the holiday exists:

```typescript
export const HOLIDAY_CATEGORIES = [
  "NATIONAL_MANDATORY", // Statutory compliance (Republic Day, etc.)
  "FESTIVAL_GAZETTED", // Major cultural celebration (Diwali, Eid, Christmas)
  "COMPANY_SPECIAL", // Annual day, hackathon off, founders day
  "RESTRICTED_OPTIONAL", // Floating / optional festival chosen by employee
  "EMERGENCY_DECLARED", // Cyclone, curfew, unforeseen public holiday
] as const

export const HOLIDAY_DURATIONS = [
  "FULL_DAY", // Entire day is off
  "FIRST_HALF_OFF", // Morning off, second half work
  "SECOND_HALF_OFF", // First half work, afternoon/evening off (e.g., Diwali Pooja)
] as const
```

#### Fields Breakdown

1. **`name` (Holiday Name):** Display title (e.g., "Diwali / Deepavali", "Independence Day").
2. **`code`:** Machine-friendly unique key per year (e.g., `DIWALI_2026`).
3. **`date`:** Target calendar date (`YYYY-MM-DD`).
4. **`category`:** Classification (`NATIONAL_MANDATORY`, `FESTIVAL_GAZETTED`, `COMPANY_SPECIAL`, `RESTRICTED_OPTIONAL`, `EMERGENCY_DECLARED`).
5. **`reason` ("Chhuti Kyu Hai"):** Clear rationale and cultural or corporate significance (e.g., _"Celebration of lights; marks the homecoming of Lord Rama and triumph of light over darkness"_ or _"Annual company foundation day celebration"_).
6. **`description` / Operational Guidelines:** Administrative guidance for employees (e.g., _"All physical offices closed. L1 support team available on emergency roster with 2.0x comp-off credits"_).
7. **`duration`:** `FULL_DAY`, `FIRST_HALF_OFF`, or `SECOND_HALF_OFF`.
8. **`isOptional`:** Boolean. If `true`, this is a Restricted Holiday (RH). The company offers a pool of RH days, and each employee can select up to their annual quota (e.g., 2 per year).
9. **`locationScope`:** Multi-branch filtering. Some holidays are location-specific (e.g., Maharashtra Day for Mumbai office only, Karnataka Rajyotsava for Bengaluru office, or `ALL` for pan-organization).
10. **`departmentScope`:** Optional filtering for 24/7 departments (e.g., Customer Support might follow a separate gazetted calendar with higher comp-off allowances).

---

## 3. Business Rules & Edge Cases

### 3.1 Holiday Falling on a Weekend (Weekend Clash)

What happens when Diwali or Independence Day falls on a Sunday or scheduled Saturday off?

- **Policy A: No Rollover (Default in Indian Tech/Private Companies):**
  - The day is marked as both `WEEK_OFF` and `HOLIDAY`.
  - No additional working day off is awarded.
- **Policy B: In-Lieu / Substitute Holiday (Optional Config):**
  - If a mandatory holiday falls on a Sunday, the following Monday is automatically designated as an **Observed Holiday (Substitute Off)**.
  - Krew supports a flag: `allowWeekendSubstitution: boolean`.

---

### 3.2 Working on a Holiday or Week-Off (Comp-Off Policy)

Employees who work during a critical deployment, emergency fix, or customer launch on a company holiday:

1. **Punch-In Allowed:**
   - The mobile punch screen detects that today is a Holiday/Week-Off.
   - It displays a banner: _"Today is an official holiday (Diwali). Your work session will be recorded for Compensatory Off."_
2. **Auto Comp-Off Generation:**
   - Punch is tagged with `PRESENT_ON_HOLIDAY`.
   - If total working hours $\ge$ 4 hours $\rightarrow$ 0.5 Day Comp-off credit proposal created.
   - If total working hours $\ge$ 7 hours $\rightarrow$ 1.0 Day Comp-off credit proposal created.
3. **Manager Approval Flow:**
   - Appears in Manager Approvals Queue: _"Aarav worked 7h 45m on Diwali (Nov 08). Approve 1.0 day Comp-Off leave credit?"_
   - On approval, the balance is added to employee's `COMP_OFF` leave balance.

---

### 3.3 Restricted / Floating Holiday Flow (RH)

Organizations often allow employees to observe regional festivals without giving the entire company a day off:

1. Admin creates 6 restricted holidays (e.g., Chhath Puja, Pongal, Onam, Good Friday, Raksha Bandhan, Guru Nanak Jayanti).
2. Company policy allocates **2 Restricted Holidays (RH)** per employee per calendar year.
3. Employee opens **Profile $\rightarrow$ Holidays $\rightarrow$ Restricted Holidays Tab**.
4. Employee selects their 2 preferred dates and clicks `Save`.
5. Selected days are automatically marked as `HOLIDAY` in the employee's personal resolution calendar.
6. Days that are not selected remain normal `WORKING_DAY`s.

---

### 3.4 Daily Resolution Priority Hierarchy

When resolving an employee's day status (`resolveEmployeeDay(userId, date)`), rules are evaluated in the following strict order of precedence:

```mermaid
flowchart TD
    Start["Date + Employee ID"] --> C1{"Check 1: Single-Day Override\n(employee_day_override)"}
    C1 -- Yes --> R1["Return OVERRIDE Status\n(Off or Working Day with shift)"]
    C1 -- No --> C2{"Check 2: Approved Leave\n(leave_request)"}
    C2 -- Yes --> R2["Return ON_LEAVE Status\n(Full / Half Day Leave)"]
    C2 -- No --> C3{"Check 3: Gazetted / Selected Holiday\n(holiday / employee_holiday_selection)"}
    C3 -- Yes --> R3["Return HOLIDAY Status\n(Name, Reason & Description)"]
    C3 -- No --> C4{"Check 4: Weekly-Off Policy\n(5-Day / 6-Day / Alternate Sat)"}
    C4 -- Yes --> R4["Return WEEK_OFF Status\n(Regular Weekend)"]
    C4 -- No --> C5["Check 5: Scheduled Shift\n(Regular Working Day)"]
```

1. **Priority 1: Employee Day Override (`employee_day_override`):**
   - Admin or manager manually converted this specific date to off or working day.
2. **Priority 2: Approved Leave Request (`leave_request`):**
   - Employee has an approved leave (Casual, Sick, Paid, Comp-off).
3. **Priority 3: Company Holiday (`holiday`):**
   - Mandatory Gazetted holiday OR an Optional Restricted Holiday opted-in by this employee.
4. **Priority 4: Base Weekly Off (`work_calendar_policy` / `employee_weekly_schedule`):**
   - Recurring day-of-week match (e.g. Sunday) or matching Alternate Saturday (e.g. 2nd/4th Saturday).
5. **Priority 5: Normal Shift Working Day:**
   - Resolves to standard working hours, work mode (`IN_OFFICE` / `REMOTE_WFH`), and grace threshold.

---

## 4. Database Architecture (`packages/db`)

### 4.1 Entity Relationship Diagram

```mermaid
erDiagram
    organization ||--o{ holiday_calendar : "maintains"
    organization ||--o{ work_calendar_policy : "defines"
    holiday_calendar ||--o{ holiday : "contains"
    holiday ||--o{ employee_holiday_selection : "opted by"
    user ||--o{ employee_holiday_selection : "selects"
    user }o--o| work_calendar_policy : "assigned policy"
    user }o--o| holiday_calendar : "assigned holiday list"

    holiday_calendar {
        uuid id PK
        varchar name
        integer year
        varchar country_code
        varchar state_code
        boolean is_default
    }

    holiday {
        uuid id PK
        uuid calendar_id FK
        varchar name
        varchar code
        date date
        varchar category
        text reason
        text description
        varchar duration
        boolean is_optional
        varchar location_scope
        boolean notify_employees
    }

    employee_holiday_selection {
        uuid id PK
        uuid user_id FK
        uuid holiday_id FK
        integer year
        timestamp created_at
    }

    work_calendar_policy {
        uuid id PK
        varchar name
        text description
        jsonb weekly_off_days
        jsonb alternate_saturdays_off
        boolean is_default
    }
```

---

### 4.2 Drizzle ORM Schema (`packages/db/src/schema/holiday.ts`)

```typescript
import {
  type AnyPgColumn,
  boolean,
  date,
  integer,
  pgTable,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"
import { user } from "./user"

export const HOLIDAY_CATEGORIES = {
  nationalMandatory: "NATIONAL_MANDATORY",
  festivalGazetted: "FESTIVAL_GAZETTED",
  companySpecial: "COMPANY_SPECIAL",
  restrictedOptional: "RESTRICTED_OPTIONAL",
  emergencyDeclared: "EMERGENCY_DECLARED",
} as const

export type HolidayCategory =
  (typeof HOLIDAY_CATEGORIES)[keyof typeof HOLIDAY_CATEGORIES]

export const HOLIDAY_DURATIONS = {
  fullDay: "FULL_DAY",
  firstHalfOff: "FIRST_HALF_OFF",
  secondHalfOff: "SECOND_HALF_OFF",
} as const

export type HolidayDuration =
  (typeof HOLIDAY_DURATIONS)[keyof typeof HOLIDAY_DURATIONS]

/**
 * 1. Holiday Calendar Master
 * Groups holidays by calendar year and regional jurisdiction
 * e.g., "All India Calendar 2026", "Bengaluru Office 2026"
 */
export const holidayCalendar = pgTable("holiday_calendar", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 100 }).notNull(), // e.g. "India National Calendar"
  year: integer("year").notNull(), // e.g. 2026
  countryCode: varchar("country_code", { length: 3 }).notNull().default("IND"),
  stateCode: varchar("state_code", { length: 10 }), // e.g. "MH", "KA", or null for national
  description: text(),
  isDefault: boolean("is_default").notNull().default(false),
  restrictedHolidayQuota: integer("restricted_holiday_quota")
    .notNull()
    .default(2),
  ...commonColumns(),
})

/**
 * 2. Holiday Table
 * Individual holiday days with rationale and admin-defined category
 */
export const holiday = pgTable(
  "holiday",
  {
    id: uuid().primaryKey().defaultRandom(),
    calendarId: uuid("calendar_id")
      .notNull()
      .references((): AnyPgColumn => holidayCalendar.id, {
        onDelete: "cascade",
      }),
    name: varchar({ length: 150 }).notNull(), // e.g. "Diwali / Deepavali"
    code: varchar({ length: 50 }).notNull(), // e.g. "DIWALI_2026"
    date: date("date").notNull(), // "2026-11-08"
    category: varchar("category", { length: 50 }).notNull().default("Festival"), // Admin managed
    // Why is this a leave? (Leave kyu hai - Single Rationale field)
    reason: text("reason").notNull(),
    // Duration: Default Full Day
    duration: varchar("duration", { length: 20 }).notNull().default("FULL_DAY"),
    // Restricted / Floating Holiday flag
    isOptional: boolean("is_optional").notNull().default(false),
    notifyEmployees: boolean("notify_employees").notNull().default(true),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("holiday_calendar_date_idx").on(table.calendarId, table.date),
  ]
)

/**
 * 3. Employee Holiday Selection
 * Tracks which optional / restricted holidays an employee has chosen
 */
export const employeeHolidaySelection = pgTable(
  "employee_holiday_selection",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references((): AnyPgColumn => user.id, {
        onDelete: "cascade",
      }),
    holidayId: uuid("holiday_id")
      .notNull()
      .references((): AnyPgColumn => holiday.id, {
        onDelete: "cascade",
      }),
    year: integer("year").notNull(),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("employee_holiday_year_unique_idx").on(
      table.userId,
      table.holidayId,
      table.year
    ),
  ]
)
```

---

## 5. API Contracts & Endpoints (`@krew/contracts-holiday`)

### 5.1 Zod Schemas

```typescript
import { dateStringSchema } from "@krew/contracts-shift"
import { z } from "zod"

export const holidayCategorySchema = z.enum([
  "NATIONAL_MANDATORY",
  "FESTIVAL_GAZETTED",
  "COMPANY_SPECIAL",
  "RESTRICTED_OPTIONAL",
  "EMERGENCY_DECLARED",
])

export const holidayDurationSchema = z.enum([
  "FULL_DAY",
  "FIRST_HALF_OFF",
  "SECOND_HALF_OFF",
])

export const createHolidayInputSchema = z.object({
  calendarId: z.string().uuid("Invalid calendar ID"),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(150),
  date: dateStringSchema,
  category: z.string().trim().min(1, "Category is required").max(50),
  reason: z
    .string()
    .trim()
    .min(3, "Reason must be at least 3 characters")
    .max(1000),
  duration: z.literal("FULL_DAY").default("FULL_DAY"),
  isOptional: z.boolean().default(false),
  notifyEmployees: z.boolean().default(true),
})

export type CreateHolidayInput = z.infer<typeof createHolidayInputSchema>

export const updateHolidayInputSchema = createHolidayInputSchema
  .partial()
  .omit({ calendarId: true })
export type UpdateHolidayInput = z.infer<typeof updateHolidayInputSchema>

export const holidayResponseSchema = z.object({
  id: z.string().uuid(),
  calendarId: z.string().uuid(),
  name: z.string(),
  code: z.string(),
  date: z.string(),
  category: z.string(),
  reason: z.string(),
  duration: z.literal("FULL_DAY"),
  isOptional: z.boolean(),
  dayOfWeek: z.number().int().min(0).max(6),
  isWeekendClash: z.boolean(),
  isSubstituted: z.boolean().optional(),
})

export type HolidayResponse = z.infer<typeof holidayResponseSchema>

export const selectRestrictedHolidayInputSchema = z.object({
  holidayId: z.string().uuid("Invalid holiday ID"),
})
```

---

### 5.2 API Routes Specification

| Method   | Endpoint                                            | Access Role | Description                                                      |
| :------- | :-------------------------------------------------- | :---------- | :--------------------------------------------------------------- |
| `GET`    | `/api/holiday-calendars`                            | All Users   | List available holiday calendars (e.g. 2025, 2026, 2027).        |
| `POST`   | `/api/holiday-calendars`                            | Admin / HR  | Create a new calendar for a year.                                |
| `GET`    | `/api/holiday-calendars/:id/holidays`               | All Users   | List all holidays for the calendar with category & reason.       |
| `POST`   | `/api/holidays`                                     | Admin / HR  | Add a new holiday with reason, category, and date.               |
| `PATCH`  | `/api/holidays/:id`                                 | Admin / HR  | Update holiday metadata, reason, or date.                        |
| `DELETE` | `/api/holidays/:id`                                 | Admin / HR  | Remove a holiday from the master.                                |
| `POST`   | `/api/holiday-calendars/:id/clone-from/:sourceYear` | Admin / HR  | Auto-clone all holidays from previous year with new dates.       |
| `GET`    | `/api/holidays/upcoming`                            | All Users   | Get the next 5 upcoming holidays (used for dashboard cards).     |
| `GET`    | `/api/holidays/restricted-pool`                     | Employee    | View available restricted holidays and remaining personal quota. |
| `POST`   | `/api/holidays/restricted-selection`                | Employee    | Select or swap an optional restricted holiday.                   |

---

## 6. Admin & Employee Web UI Workflows (`apps/web`)

### 6.1 Holiday Master Admin Settings (`/settings/holidays`)

Located under **Company Settings $\rightarrow$ Holidays & Calendar**:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Settings / Holidays & Calendars                                   [ + Add Holiday ]    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Year Selector: [ 2026 ▼ ]   Calendar: [ National India Calendar (Default) ▼ ]          │
│                                                                                        │
│ ┌─ Weekly-Off Configuration ─────────────────────────────────────────────────────────┐ │
│ │ Work Week Days:      [✓] Mon  [✓] Tue  [✓] Wed  [✓] Thu  [✓] Fri  [ ] Sat  [ ] Sun  │ │
│ │ Alternate Saturdays: [ ] 1st Sat   [✓] 2nd Sat   [ ] 3rd Sat   [✓] 4th Sat   [ ] 5th│ │
│ └────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                        │
│ ┌─ 2026 Gazetted & Company Holidays (14 Total) ──────────────────────────────────────┐ │
│ │ DATE        NAME               CATEGORY          TYPE         REASON        ACTION │ │
│ │ 26 Jan 2026 Republic Day       National (Stat.)  Full Day     Indian Const. [Edit] │ │
│ │ 17 Mar 2026 Holi               Festival Gazetted Full Day     Spring fest   [Edit] │ │
│ │ 15 Aug 2026 Independence Day   National (Stat.)  Full Day     Freedom 1947  [Edit] │ │
│ │ 02 Oct 2026 Gandhi Jayanti     National (Stat.)  Full Day     Bapu Birthday [Edit] │ │
│ │ 08 Nov 2026 Diwali             Festival Gazetted Full Day     Deepavali     [Edit] │ │
│ │ 09 Nov 2026 Govardhan Puja     Restricted (RH)   Optional     Post-Diwali   [Edit] │ │
│ │ 25 Dec 2026 Christmas          Festival Gazetted Full Day     Jesus Nativity[Edit] │ │
│ └────────────────────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### 6.2 "Add / Edit Holiday" Modal Anatomy

Following the strict button rules from [`docs/glossary.md`](./glossary.md) (button label is a general verb: `Create` or `Save`, cancel is `Cancel`):

```
┌────────────────────────────────────────────────────────┐
│ Add Holiday                                        [X] │
├────────────────────────────────────────────────────────┤
│ Holiday Name *                                         │
│ [ Diwali / Deepavali                                 ] │
│                                                        │
│ Date *                                                 │
│ [ 2026-11-08                                      📅 ] │
│                                                        │
│ Category *                                             │
│ [ Festival Gazetted (Mandatory)                     ▼ ] │
│   • National Statutory                                 │
│   • Festival Gazetted                                  │
│   • Company Special                                    │
│   • Restricted / Floating (Optional)                  │
│   • Emergency / Ad-hoc Closure                         │
│                                                        │
│ Reason ("Kyu Chhuti Hai") *                            │
│ [ Festival of lights celebrating triumph of light    ] │
│ [ over darkness and homecoming of Lord Rama.         ] │
│                                                        │
│ [✓] Restricted / Floating Holiday (Optional Choice)    │
│ [✓] Send advance push notification to team 1 day before│
├────────────────────────────────────────────────────────┤
│ [ Cancel ]                                    [ Create ]│
└────────────────────────────────────────────────────────┘
```

---

### 6.3 Employee Holiday View & Restricted Holiday Picker

On the Employee Web Portal (`/calendar` or `/profile/holidays`) and Mobile App:

1. **Yearly List with "Chhuti Kyu Hai" Explanations:**
   - Cards displaying the date, countdown (e.g. _"In 12 days"_), cultural badge, and a friendly explanation of why the holiday is celebrated.
2. **Restricted Holiday Quota Tracker:**
   - Progress bar: _"1 of 2 Restricted Holidays Selected"_.
   - Interactive button: `Select` / `Change` next to optional festivals.

---

## 7. Resolution Engine Integration (`packages/features/shift`)

We replace the hardcoded `COMPANY_HOLIDAYS` dictionary currently in `packages/features/shift/server/services/shift-service.ts` with the dynamic database-backed Holiday repository:

```typescript
// Replace:
// const COMPANY_HOLIDAYS: Record<string, string> = { ... }

// With:
const holiday = await this.holidayRepo.findActiveHolidayForDate(userId, dateStr)

if (holiday) {
  return {
    date: dateStr,
    dayOfWeek,
    isWorkingDay: false,
    workMode: "IN_OFFICE",
    startTime: null,
    endTime: null,
    graceMinutes: 0,
    dayType: "HOLIDAY",
    isOverridden: false,
    overrideReason: `${holiday.name} — ${holiday.reason}`,
  }
}
```

---

## 8. Phased Implementation Roadmap

```mermaid
flowchart LR
    M1["Phase 1: DB & Contracts\nSchema, Migrations & Seeds"] --> M2["Phase 2: Holiday Domain Service\nHolidayService & Shift Hookup"]
    M2 --> M3["Phase 3: API Endpoints\nAdmin & Employee Routes"]
    M3 --> M4["Phase 4: Admin Web UI\nHoliday Master & Week-off Toggles"]
    M4 --> M5["Phase 5: Mobile App View\nUpcoming Cards & Push Alerts"]
```

### Phase 1: Database & Contracts

- Create `packages/db/src/schema/holiday.ts` (`holidayCalendar`, `holiday`, `employeeHolidaySelection`).
- Update `packages/db/src/schema/index.ts` to export new schemas.
- Add seed data for standard 2026 Indian Gazetted Holidays with rich descriptions and reasons.
- Create `@krew/contracts-holiday` package with Zod validation schemas.
- Run `bun run db:status` and verify migration files.

### Phase 2: Domain Services & Shift Resolution Integration

- Implement `HolidayService` in `packages/features/holiday/`.
- Wire `HolidayService` into `ShiftService.resolveEmployeeDay` so calendar resolution dynamically queries database holidays instead of mock data.
- Support Alternate Saturday logic (`1st, 2nd, 3rd, 4th, 5th` Saturday off calculation).
- Add unit tests verifying:
  - Gazetted holiday resolution.
  - Restricted holiday selection and quota enforcement.
  - Alternate Saturday calculations.
  - Weekend clash handling.

### Phase 3: REST API Endpoints (`apps/api`)

- Implement controller routes in `apps/api/src/routes/holidays.ts`.
- Enforce RBAC permissions using `withPolicy`:
  - `admin:read` / `admin:write` for managing Master Holiday lists and Weekly-Off rules.
  - `employee:read` for viewing holidays and selecting Restricted Holidays.
- Test endpoints with Hono test harness.

### Phase 4: Web Admin UI (`apps/web`)

- Create `/settings/holidays` page.
- Build the **Weekly-Off Rules Component** with day toggles (Sat/Sun) and Alternate Saturday checkboxes.
- Build the **Holiday Master Data Table** with filter by Year and Category badges.
- Build the **Add/Edit Holiday Modal** with reason, operational description, and category selector.
- Use `@krew/ui` components (`Button`, `Dialog`, `Badge`, `Typography`, `Input`, `Select`).

### Phase 5: Mobile & Attendance Integration (`apps/mobile`)

- Add **Upcoming Holidays Card** on Home Screen (Bento grid).
- Show Holiday indicator on Clock-In screen when employee is punching on a holiday.
- Auto-tag punch as `HOLIDAY_WORK` and trigger Comp-off proposal in Manager Approvals.
