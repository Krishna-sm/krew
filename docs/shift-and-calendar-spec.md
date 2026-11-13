# Employee Shift & Calendar Management Specification

> Architecture, Best Practices, Data Model & Implementation Plan for Shift Scheduling and Employee Calendars (Week-offs & Overrides) in Krew.

---

## 1. Executive Summary & Best Recommendations

In a modern, lightweight HRMS (built for 10–50 team members scaling to 200+), shift and calendar management must strike a balance between **zero daily administrative friction** and **high flexibility for real-world exceptions**.

### Key Architectural Recommendations

| Area                   | Traditional Mistake                                                              | Krew Best-Practice Recommendation                                     | Why?                                                                                                                                                       |
| :--------------------- | :------------------------------------------------------------------------------- | :-------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Week-Offs**          | Asking Admin to manually tick 30 checkboxes every month for every employee.      | **Pattern-Based Policy with 1-Click Calendar Overrides**.             | 95% of employees follow a standard weekly pattern (e.g. 5-day week or 2nd/4th Sat off). Admin only touches the calendar when an exception happens.         |
| **Shift Assignment**   | Updating `user.shift_id` directly in the user row.                               | **Effective-Dated Assignment History** (`employee_shift_assignment`). | Directly updating user row corrupts historical attendance, past payroll, and previous month late-mark audits.                                              |
| **Employee Creation**  | Making Admin pick shifts, break times, and week-offs from scratch for each hire. | **Department-Level Inheritance**.                                     | Creating an Engineer auto-assigns "General Tech Shift (10 AM - 7 PM, Sat-Sun Off)". Admin can override if needed, but 90% of hires require 0 extra clicks. |
| **Week-off Punch**     | Blocking employee from punching in on Sunday/holiday.                            | **Allow + Flag as `WEEK_OFF_WORK` + Auto Comp-off proposal**.         | Blocking causes frustration during urgent releases/emergencies. Permitting with automatic compensatory off flags solves payroll and compliance cleanly.    |
| **Late Marks & Grace** | Hard cut-off (e.g. 9:31 AM is instant penalty).                                  | **Configurable Grace Window (e.g. 15 mins) + 3 Strikes/Month**.       | Reduces unnecessary HR regularization tickets for trivial 3-5 minute traffic delays.                                                                       |

---

## 2. Deep-Dive: Resolving the 6 Core Practical Scenarios

### 2.1 Week-Off Management: Pattern + Exception Overrides

Instead of a tedious manual checklist or a rigid hardcoded weekend, we adopt a **Dual-Layer Calendar Engine**:

1. **Layer 1: The Base Weekly Rule (Set once per policy):**
   - Standard 5-Day: Sunday & Saturday off (`days: [0, 6]`).
   - Standard 6-Day: Sunday only off (`days: [0]`).
   - Alternate Saturdays: Sunday off + 2nd and 4th Saturday off (`days: [0]`, `alternateSaturdays: [2, 4]`).
   - Custom Rotational: E.g., Tuesday & Wednesday off for Support team (`days: [2, 3]`).

2. **Layer 2: 1-Click Interactive Calendar Grid (Employee Level):**
   - Admin opens an employee's profile -> **Calendar Tab**.
   - The calendar displays the month with color-coded badges:
     - ⚪ `OFF`: Auto-calculated week-off.
     - 🔵 `WORK`: Scheduled working day with assigned shift name.
     - 🟡 `HOLIDAY`: Company gazetted holiday.
   - **Admin Override Action:** Admin clicks on any date (e.g. Nov 14, a working Thursday). A small popover appears:
     - 🟢 _Mark as Custom Week-Off_ (e.g., worked on Sunday, taking Thursday off).
     - 🔵 _Swap Shift for this day only_ (e.g., assign Night Shift for 1 night).
     - 📝 _Add Note / Reason_ (e.g., "Deployment support compensatory off").

---

### 2.2 Shift Updates & Effective Dates

When an admin updates an employee's shift:

- The UI asks: **"When does this shift take effect?"**
  - **Option A (Default):** _Immediately (from today onwards)_.
  - **Option B:** _Next Pay Cycle / Next Monday_ (Future-dated).
  - **Option C:** _Custom Past Date_ (Backdated change).
- If **Backdated** is selected, a checkbox appears:
  - ☑️ _Recalculate attendance for the past days using the new shift timings._
  - If checked, the attendance engine re-evaluates punches between `effectiveDate` and `today`, adjusting late marks or half-day statuses accordingly.

---

### 2.3 Punches on Week-Offs & Holidays (Comp-Off Flow)

When an employee punches in on an official Week-Off or Company Holiday:

1. **Mobile App Behavior:**
   - The app detects the day is an off-day and shows a soft banner: _"Working on a Week-Off. Your punch will be recorded for Compensatory Off."_
   - Punch-in is allowed smoothly.
2. **Backend Processing:**
   - Attendance status is saved as `PRESENT_WEEK_OFF`.
   - Total hours worked are calculated.
   - If hours $\ge$ 4 hrs: Suggests 0.5 Comp-Off. If $\ge$ 7 hrs: Suggests 1.0 Comp-Off.
3. **Manager / Admin Dashboard:**
   - An alert appears in the Approvals queue: _"Vikram worked 8h 15m on Sunday (Nov 8). Approve +1 Comp-Off leave credit?"_
   - With 1 click, the comp-off is credited to the employee's leave balance.

---

### 2.4 Late Marks, Grace Periods & Half-Day Rules

Every shift template defines 4 standard metrics:

| Metric                  | Example Value | Description                                                                      |
| :---------------------- | :------------ | :------------------------------------------------------------------------------- |
| `startTime`             | `09:30 AM`    | Official shift start.                                                            |
| `graceMinutes`          | `15 mins`     | Punch between `09:30` and `09:45` is marked **Present (On-Time)**.               |
| `lateMarkThreshold`     | `09:45 AM`    | Punch between `09:46` and `11:30` is marked **Late**.                            |
| `halfDayThresholdHours` | `4.0 hrs`     | Working between 4 to 7 hours counts as **Half-Day**. Under 4 hours = **Absent**. |
| `fullDayThresholdHours` | `8.0 hrs`     | Working 8+ hours counts as **Full-Day**.                                         |

**Monthly Late Policy (Optional Company Rule):**

- Up to 3 late marks per month = No deduction (Grace quota).
- 4th late mark onwards = 0.5 Casual Leave deduction or warning notification.

---

### 2.5 Multi-Level Shift Inheritance (Zero Effort Onboarding)

When onboarding a new employee:

```
Organization Default (General Shift: 9:30-6:30, Sat-Sun Off)
          │
          ▼
Department Default (e.g. Support: 2:00-11:00, Sun-Mon Off)
          │
          ▼
Employee Override (Custom Shift if explicitly chosen by Admin)
```

- When creating an employee, selecting **Department = Engineering** automatically pre-fills the shift and week-off policy.
- Admin only touches shift fields if the employee is an exception.

---

### 2.6 Overnight Shifts (Crossing Midnight)

Even if initial shifts are daytime, the database architecture supports overnight shifts cleanly:

- `crossesMidnight`: Boolean flag on `shift`.
- **Punch-In Rule:** Attendance is always mapped to the **date of the Shift Start (Punch-in day)**.
  - _Example:_ Punch-in at 10:00 PM on Friday, punch-out at 6:00 AM on Saturday. The entire record belongs to Friday's attendance ledger. Saturday remains a valid week-off.

---

## 3. Database Architecture (`packages/db`)

### 3.1 Entity Relationship Diagram

```mermaid
erDiagram
    user ||--o{ employee_shift_assignment : "has shifts"
    user ||--o{ employee_calendar_override : "has custom day overrides"
    user }o--|| work_calendar_policy : "assigned calendar"
    shift ||--o{ employee_shift_assignment : "assigned to"
    department ||--o| shift : "default shift"
    department ||--o| work_calendar_policy : "default calendar"

    shift {
        uuid id PK
        varchar name
        varchar code
        time start_time
        time end_time
        integer grace_minutes
        integer half_day_threshold_minutes
        integer full_day_threshold_minutes
        boolean crosses_midnight
        boolean is_active
    }

    work_calendar_policy {
        uuid id PK
        varchar name
        text description
        jsonb weekly_off_days
        jsonb alternate_saturdays
        boolean is_default
    }

    employee_shift_assignment {
        uuid id PK
        uuid user_id FK
        uuid shift_id FK
        date effective_from
        date effective_to
        text reason
    }

    employee_calendar_override {
        uuid id PK
        uuid user_id FK
        date date
        varchar override_type
        uuid override_shift_id FK
        text reason
    }
```

### 3.2 Schema Definition (Drizzle ORM)

#### `shift` Table (`packages/db/src/schema/shift.ts`)

```typescript
import { boolean, integer, pgTable, time, varchar } from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"

export const shift = pgTable("shift", {
  ...commonColumns(),
  name: varchar({ length: 100 }).notNull(), // e.g., "General Shift", "Morning Shift"
  code: varchar({ length: 20 }).notNull().unique(), // e.g., "GEN", "MORN"
  startTime: time("start_time").notNull(), // "09:30:00"
  endTime: time("end_time").notNull(), // "18:30:00"
  graceMinutes: integer("grace_minutes").notNull().default(15),
  halfDayThresholdMinutes: integer("half_day_threshold_minutes")
    .notNull()
    .default(240), // 4 hours
  fullDayThresholdMinutes: integer("full_day_threshold_minutes")
    .notNull()
    .default(480), // 8 hours
  crossesMidnight: boolean("crosses_midnight").notNull().default(false),
  isDefault: boolean("is_default").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
})
```

#### `work_calendar_policy` Table (`packages/db/src/schema/calendar-policy.ts`)

```typescript
import { boolean, jsonb, pgTable, text, varchar } from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"

export const workCalendarPolicy = pgTable("work_calendar_policy", {
  ...commonColumns(),
  name: varchar({ length: 100 }).notNull(), // "Standard 5-Day", "Alternate Saturdays (2nd & 4th)"
  description: text(),
  // Array of day indices: 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  weeklyOffDays: jsonb("weekly_off_days")
    .$type<number[]>()
    .notNull()
    .default([0, 6]),
  // Which Saturdays are off: e.g. [2, 4] for 2nd and 4th Saturday. Empty array if all or none.
  alternateSaturdays: jsonb("alternate_saturdays")
    .$type<number[]>()
    .default([]),
  isDefault: boolean("is_default").notNull().default(false),
})
```

#### `employee_shift_assignment` Table (`packages/db/src/schema/employee-shift-assignment.ts`)

```typescript
import { date, pgTable, text, uuid } from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"
import { shift } from "./shift"
import { user } from "./user"

export const employeeShiftAssignment = pgTable("employee_shift_assignment", {
  ...commonColumns(),
  userId: uuid("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  shiftId: uuid("shift_id")
    .notNull()
    .references(() => shift.id, { onDelete: "restrict" }),
  effectiveFrom: date("effective_from").notNull(),
  effectiveTo: date("effective_to"), // null means currently active indefinitely
  reason: text(), // e.g. "Promoted to evening support lead"
})
```

#### `employee_calendar_override` Table (`packages/db/src/schema/calendar-override.ts`)

```typescript
import { date, pgTable, text, uuid, varchar } from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"
import { shift } from "./shift"
import { user } from "./user"

export const employeeCalendarOverride = pgTable("employee_calendar_override", {
  ...commonColumns(),
  userId: uuid("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  // Type: "WEEK_OFF" (converted to holiday/off), "WORKING_DAY" (converted to work day), "SHIFT_OVERRIDE"
  overrideType: varchar("override_type", { length: 30 }).notNull(),
  overrideShiftId: uuid("override_shift_id").references(() => shift.id),
  reason: text().notNull(), // e.g. "Comp-off against Sunday release"
})
```

#### Linking to `user` Table (`packages/db/src/schema/user.ts`)

```typescript
// Add calendar policy reference to user
calendarPolicyId: uuid("calendar_policy_id").references(
  () => workCalendarPolicy.id,
  { onDelete: "set null" }
),
```

---

## 4. API Endpoints & Contract Specs

### 4.1 Master Shift Management (`/api/shifts`)

- `GET /api/shifts` — List all company shifts (Active/Inactive filter).
- `POST /api/shifts` — Create new shift definition (Admin only).
- `PATCH /api/shifts/:id` — Update shift timings, grace period, or thresholds.
- `DELETE /api/shifts/:id` — Archive shift (blocked if employees are currently active on it).

### 4.2 Calendar Policy Management (`/api/calendar-policies`)

- `GET /api/calendar-policies` — List all work calendar policies (5-day, 6-day, 2nd/4th Sat off).
- `POST /api/calendar-policies` — Create new policy.
- `PATCH /api/calendar-policies/:id` — Update policy rules.

### 4.3 Employee Shift & Calendar Management (`/api/employees/:id/...`)

- `GET /api/employees/:id/schedule`
  - Returns current active shift, calendar policy, and upcoming overrides.
- `POST /api/employees/:id/shifts`
  - Body: `{ shiftId: string, effectiveFrom: string, reason?: string, recalculatePast?: boolean }`
  - Assigns shift from `effectiveFrom`. Automatically closes the previous assignment by setting its `effectiveTo`.
- `GET /api/employees/:id/calendar?month=2026-11`
  - Returns every day of the month with resolved status:
    ```json
    {
      "date": "2026-11-14",
      "dayOfWeek": 6,
      "isWorkingDay": false,
      "dayType": "WEEK_OFF",
      "shift": {
        "name": "General Shift",
        "startTime": "09:30:00",
        "endTime": "18:30:00"
      },
      "override": null
    }
    ```
- `POST /api/employees/:id/calendar-overrides`
  - Body: `{ date: "2026-11-14", overrideType: "WORKING_DAY", overrideShiftId?: string, reason: "Sprint Release" }`
  - Inserts/updates an override for that specific date.
- `DELETE /api/employees/:id/calendar-overrides/:date`
  - Reverts the day back to the default policy calculation.

---

## 5. Daily Resolution Engine (`resolveEmployeeDay`)

Both the **Mobile Punch Screen** and the **Attendance Engine** share one central pure function:

```typescript
interface ResolvedDay {
  date: string
  isWorkingDay: boolean
  dayType: "WORKING_DAY" | "WEEK_OFF" | "HOLIDAY"
  shift: ShiftSummary | null
  isOverridden: boolean
  overrideReason?: string
}

async function resolveEmployeeDay(
  userId: string,
  date: Date
): Promise<ResolvedDay>
```

### Resolution Logic (Priority Hierarchy):

1. **Check 1: Single-day Override (`employee_calendar_override`):**
   - If override exists for this date $\rightarrow$ Return override type (`WORKING_DAY` or `WEEK_OFF`) with override shift.
2. **Check 2: Gazetted Company Holiday (`holiday` table):**
   - If date matches an active holiday $\rightarrow$ `dayType: "HOLIDAY"`, `isWorkingDay: false`.
3. **Check 3: Base Weekly Policy (`work_calendar_policy`):**
   - If day of week is in `weeklyOffDays` $\rightarrow$ `dayType: "WEEK_OFF"`, `isWorkingDay: false`.
   - If Saturday and week index (1st, 2nd, 3rd, 4th, 5th) is in `alternateSaturdays` $\rightarrow$ `dayType: "WEEK_OFF"`, `isWorkingDay: false`.
4. **Check 4: Active Shift Assignment (`employee_shift_assignment`):**
   - Query shift where `effectiveFrom <= date` AND (`effectiveTo IS NULL` OR `effectiveTo >= date`).
   - If found $\rightarrow$ `dayType: "WORKING_DAY"`, `isWorkingDay: true`, `shift: matchedShift`.
   - If none found $\rightarrow$ Fall back to company default shift.

---

## 6. Admin Web UI / UX Workflow (`apps/web`)

### 6.1 Employee Profile: "Schedule & Calendar" Tab

Under `/employees/[id]`, add a dedicated **Schedule** tab:

1. **Top Status Summary Bar:**
   - **Current Shift Card:** `General Shift (09:30 AM – 06:30 PM)` with a **"Change Shift"** button.
   - **Current Policy Card:** `5-Day Work Week (Sat & Sun Off)` with a **"Change Policy"** button.
   - **Grace & Rules:** `15 min grace · 4h half-day threshold`.

2. **Interactive Month Calendar Grid:**
   - Full calendar month view displaying days color-coded:
     - Normal working days (White / subtle card border)
     - Week-offs (Subtle slate grey background with `Week Off` badge)
     - Holidays (Subtle amber/gold background with holiday name)
     - Overridden days (Blue dotted border with `Manual Override` indicator)
   - **Action Popover:**
     - Clicking on any date opens an inline popover:
       - _"Nov 14: Currently Scheduled as Week-Off"_
       - Action 1: **"Convert to Working Day"** (Select Shift)
       - Action 2: **"Convert to Week-Off"**
       - Input: Reason (Required for audit trail).
       - Button: Save.

3. **Change Shift Modal:**
   - Dropdown of available Shifts.
   - Radio buttons for Effective Timing:
     - `Immediately (Starting Today)`
     - `Next Monday (Nov 16, 2026)`
     - `Custom Date...`
   - Audit reason notes field.

---

## 7. Phased Implementation Roadmap

```mermaid
flowchart LR
    P1["Phase 1: DB & Contracts\n(Schema, Migrations, Seeds)"] --> P2["Phase 2: Master Settings\n(Shifts & Policies CRUD)"]
    P2 --> P3["Phase 3: Employee Calendar Tab\n(Visual Grid & Overrides)"]
    P3 --> P4["Phase 4: Punch Engine Hookup\n(Grace, Late, Overtime)"]
```

### Phase 1: Database & Contracts

- Create `packages/db/src/schema/shift.ts`.
- Create `packages/db/src/schema/calendar-policy.ts`.
- Create `packages/db/src/schema/employee-shift-assignment.ts`.
- Create `packages/db/src/schema/calendar-override.ts`.
- Run `bun run db:status` and generate migrations.
- Seed default shifts (General 9:30-6:30) and default calendar (5-day Sat/Sun Off).
- Create Zod schemas in `packages/contracts/shift/`.

### Phase 2: Feature Services & API Routes

- Create feature module `packages/features/shift/` with Drizzle repositories.
- Implement `resolveEmployeeDay()` service function with unit tests.
- Add controllers in `apps/api/src/controllers/shift.ts` and employee calendar routes.
- Add access-control policies: Admin/HR can edit; Employees can view their own calendar.

### Phase 3: Web Admin UI

- Add Schedule tab in `apps/web/app/(main)/employees/[id]/`.
- Build the Interactive Monthly Calendar grid component using `@krew/ui`.
- Build the "Change Shift" modal and "Day Override" popover.
- Add Master Shift settings page under `/settings/shifts`.

### Phase 4: Mobile & Attendance Integration

- Update Mobile app Home punch card: Fetch today's resolved shift to show shift timings and live countdown.
- Attendance punch handler checks `graceMinutes` and `halfDayThresholdMinutes`.
- Auto-flag week-off punches for Comp-off approval.
