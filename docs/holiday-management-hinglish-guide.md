# Holiday & Week-Off Management — Complete Industry Guide & Internal Spec (Hinglish)

> **Document Type:** Internal Discussion & Review Spec  
> **Target Audience:** Engineering, Product, HR & Founders  
> **Status:** Draft for Review / Comments  
> **Tracking Issue:** [#252](https://github.com/Krishna-sm/krew/issues/252) · **Related Issue:** [#251](https://github.com/Krishna-sm/krew/issues/251) (`@krew/infra/date`)  
> **Core Principle:** 100% Admin Choice (Kuch bhi code me hardcode/fixed nahi hai), Minimal Schema (No location bloat, default Full Day, Single 'Reason' field for Chhuti Kyu Hai), and Production-Grade System Breakers Safeguards.

---

## Quick Navigation

1. [Centralized Management: Global vs Group Calendar (Admin Choice)](#1-centralized-management-global-vs-group-calendar)
2. [Week-Off Patterns (5-Day, 6-Day, Alternate Saturdays & Rotational)](#2-week-off-patterns-admin-configurable)
3. [Special Day Holidays & "Leave Kyu Hai" Rationale](#3-special-day-holidays-leave-kyu-hai-rationale--metadata)
4. [Complexity & System Breakers (Failure Modes & Safeguards)](#4-complexity--system-breakers-failure-modes--safeguards)
5. [UX Gaps in Existing HRMS & How Krew Solves Them](#5-ux-gaps-in-existing-hrms--how-krew-solves-them)
6. [Daily Resolution Priority Engine](#6-daily-resolution-priority-engine)
7. [Phased Implementation Roadmap](#7-phased-implementation-roadmap)

---

## 1. Centralized Management: Global vs Group Calendar

Pura week-off aur holiday management ek **Centralized Hub** se chalega. Iska matlab: HR ko kabhi bhi har bande ke profile par ja kar 30 din manually tick nahi karne padenge.

```mermaid
flowchart TD
    Admin["Admin / HR Manager"] --> Hub["Centralized Calendar Hub\n(settings/calendar)"]

    Hub --> Week["1. Work Week Rules\n(Admin Choice: Mon-Fri, Mon-Sat, Alt-Sat, or Custom)"]
    Hub --> Hols["2. Holiday Master\n(Admin Adds/Edits Any Festival with Reason)"]

    Week --> Engine["Central Calendar Engine"]
    Hols --> Engine

    Engine --> AllUsers["Propagates Instantly to Entire Team\n(Clean & Zero-Maintenance)"]
    Engine --> Override["1-Click Date Override\n(For Individual Special Cases)"]
```

### Key Principles:

1. **Admin Controlled, Not Hardcoded:**
   - Chahe work-week pattern ho ya holidays ki category, sab kuch Admin Panel se configure hota hai.
   - Admin decide karta hai ki kaunsi chhutiyan company me hongi, unka kya naam hoga, aur chhutti kyu hai.
2. **Clean & Minimal Data Model:**
   - **No Location Bloat:** Company holidays poori organization ke liye ek central calendar follow karti hain.
   - **Single Reason Field:** `description` field ko hata diya gaya hai. Sirf ek single `reason` ("Chhuti Kyu Hai") field rehta hai jo sab kuch clearly explain karta hai.
   - **Default Full Day:** Sabhi holidays default roop se **Full Day** treat hoti hain.
3. **Instant Zero-Click Propagation:**
   - Admin centralized hub par rule update karega, aur poore system ke sabhi users ka calendar bina kisi manual intervention ke instantly update ho jayega.

---

## 2. Week-Off Patterns (Admin Configurable)

Admin settings me week days ko seamlessly toggle kar sakta hai:

| Pattern                 | Config in DB (`weeklyOffDays`)  | `alternateSaturdaysOff`      | Use Case                           |
| :---------------------- | :------------------------------ | :--------------------------- | :--------------------------------- |
| **Standard 5-Day**      | `[0, 6]` (Sun, Sat Off)         | `[]`                         | Tech, Design, Management           |
| **Standard 6-Day**      | `[0]` (Sun Off)                 | `[]`                         | Operations, Logistics, Field Sales |
| **Alternate Saturdays** | `[0]` (Sun Off)                 | `[2, 4]` (2nd & 4th Sat Off) | Banking & Corporate Standard       |
| **Custom 4-Day Week**   | `[0, 5, 6]` (Sun, Fri, Sat Off) | `[]`                         | Modern European / R&D Teams        |
| **Custom Rotational**   | `[2, 3]` (Tue, Wed Off)         | `[]`                         | 24/7 DevOps & Support Shifts       |

---

## 3. Special Day Holidays: "Chhuti Kyu Hai" Rationale & Metadata

Har holiday sirf ek date nahi hoti; wo ek business aur cultural event hoti hai:

```typescript
export interface HolidayRecord {
  id: string
  name: string // "Diwali / Deepavali"
  date: string // "2026-11-08"
  category: string // Admin-managed category label
  reason: string // "Chhuti Kyu Hai" — Single field for context & guidelines
  duration: "FULL_DAY" // Default Full Day
  isOptional: boolean // Restricted / Floating Holiday (RH)
}
```

### Holiday Categories (100% Admin Panel Defined):

- Admin panel par category field free-text ya custom tag dropdown hota hai (e.g. "Mandatory", "Festival", "Company Day", "Optional Floating").
- Code me koi bhi rigid category hardcoded nahi hoti.

---

## 4. Complexity & System Breakers (Failure Modes & Safeguards)

> [!CAUTION]
> Real-world HRMS me sabse bade bugs aur payroll disputes calendar/holiday engine me hi aate hain. Niche 8 critical **System Breakers** aur unke **Engineering Safeguards** diye gaye hain:

```mermaid
flowchart TD
    subgraph Breakers["Potential System Breakers"]
        B1["Breaker 1: Recalculation Storm\n(Past payroll corrupted on rule change)"]
        B2["Breaker 2: Live Holiday Deletion\n(In-flight punches crash or orphan)"]
        B3["Breaker 3: UTC Date Drift\n(12 AM - 5:30 AM wrong day mapping)"]
        B4["Breaker 4: 5th Saturday Overflow\n(Months with 5 Saturdays bug)"]
        B5["Breaker 5: Holiday vs Approved Leave Clash\n(Employee loses leave balance)"]
        B6["Breaker 6: Midnight Shift Boundary\n(Fri night punch counted on Sat)"]
    end

    subgraph Safeguards["Krew Circuit-Breaker Safeguards"]
        S1["Payroll Lock Date\n(Past processed dates are immutable)"]
        S2["Snapshot In-Flight Punches\n(Preserve status at punch time)"]
        S3["Pure YYYY-MM-DD Dates\n(No UTC timestamp time-zone shift)"]
        S4["Math.ceil(day / 7) Formula\n(Strict month-bounded evaluation)"]
        S5["Auto-Reversal Hook\n(Auto-refund CL when holiday declared)"]
        S6["Punch-In Date Anchor\n(Shift tied to punch-in, not punch-out)"]
    end

    B1 ==> S1
    B2 ==> S2
    B3 ==> S3
    B4 ==> S4
    B5 ==> S5
    B6 ==> S6
```

---

### Breaker 1: The "Recalculation Storm" (Past Payroll Corruption)

- **The Breaker:** Admin ne 15 November ko ek purani holiday delete kar di ya working week rule change kiya. Agar backend naively pichhle 6 mahine ke attendance records dubara calculate karne laga, toh purani approved attendances "Absent" ban jayengi aur already transfer ho chuki salaries ka audit fail ho jayega!
- **Krew Safeguard (Closed Period Lock):**
  - Database me `payrollLockedUntilDate` field hota hai (e.g. `2026-10-31`).
  - Agar Admin koi aisi date change karta hai jo locked date se pehle ki hai, toh system **hard-block** karta hai: _"Cannot modify calendar for closed payroll period 2026-10"_.
  - Any future change takes effect from `today` onwards.

---

### Breaker 2: Live Holiday Deletion during Active Work Hours

- **The Breaker:** Aaj Diwali hai. Subah 9:00 AM do on-call engineers ne punch-in kiya (`PRESENT_ON_HOLIDAY`). Subah 11:00 AM Admin ne galti se ya urgently system se Diwali holiday row delete kar di. Live running attendance session orphan ho jata hai ya crash kar deta hai.
- **Krew Safeguard (Punch Snapshotting):**
  - Jab punch create hota hai, toh us waqt ka resolved day type (`dayType: "HOLIDAY"`, `holidayId`) attendance row me snapshot ho jata hai.
  - Baad me master se holiday hatane par bhi open attendance record crash nahi hota; wo HR audit screen par reconciliation alert show karta hai.

---

### Breaker 3: Timezone & UTC Midnight Date-Boundary Drift

- **The Breaker:** Agar holiday date ko `TIMESTAMP WITH TIME ZONE` store kiya jaye (e.g. `2026-11-08T00:00:00.000Z`), toh Indian Standard Time (IST = UTC + 5:30) me ye date midnight par shift ho sakti hai. Raat 12:00 AM se 5:30 AM ke beech login karne wale employees pichhli date me resolve ho jate hain!
- **Krew Safeguard (Centralized `@krew/infra/date` — Tracked in Issue [#251](https://github.com/Krishna-sm/krew/issues/251)):**
  - String manipulation ya ad-hoc `split("-")` ki jagah centralized date primitives use honge.
  - Standardized date helpers and timestamp serialization in `@krew/infra/date`.
  - Zero timezone conversion drift between mobile, web, and API.

---

### Breaker 4: The 5-Saturday / 29-Day Leap Year Overflow

- **The Breaker:** 31-day months (jaise March ya October) me 5 Saturdays aate hain. Purane scripts jo `day / 7` ko bina `ceil` ke calculate karte hain, wo 5th Saturday ko 1st Saturday ya invalid index evaluate kar dete hain.
- **Krew Safeguard (Strict Formula):**
  $$\text{saturdayOccurrence} = \left\lceil \frac{\text{dayOfMonth}}{7} \right\rceil$$
  - Day 1–7 $\rightarrow$ 1st Sat (`ceil = 1`) $\rightarrow$ Working
  - Day 8–14 $\rightarrow$ 2nd Sat (`ceil = 2`) $\rightarrow$ **OFF**
  - Day 15–21 $\rightarrow$ 3rd Sat (`ceil = 3`) $\rightarrow$ Working
  - Day 22–28 $\rightarrow$ 4th Sat (`ceil = 4`) $\rightarrow$ **OFF**
  - Day 29–31 $\rightarrow$ 5th Sat (`ceil = 5`) $\rightarrow$ **Working**

---

### Breaker 5: Holiday vs Pre-Approved Leave Collision (Double Deduction)

- **The Breaker:** Employee ne 2 mahine pehle Nov 14 ko Casual Leave apply ki thi jo approve ho chuki thi. Aaj Admin ne Nov 14 ko company holiday declare kar diya. Agar logic handle nahi kiya, toh employee ki leave balance se 1 din kat jayega halaki us din sabhi ke liye office band tha!
- **Krew Safeguard (Auto-Reversal Hook):**
  - Jab Admin kisi date ko Holiday banata hai, background task check karta hai: _Kya is date par kisi ka approved leave request hai?_
  - Agar haan, toh system us leave deduction ko **auto-reverse** karta hai, employee ke balance me +1 wapas credit karta hai, aur alert bhejta hai: _"Nov 14 declared Holiday. Your 1.0 Casual Leave has been restored."_

---

### Breaker 6: Overnight Shifts Crossing into a Week-off

- **The Breaker:** Support engineer Friday raat 10:00 PM punch-in karta hai aur Saturday subah 6:00 AM punch-out karta hai. Saturday week-off hai. Unhandled system Saturday subah ke clock-out punch ko dekhkar usko "Saturday Week-Off Punch" samajh leta hai aur extra comp-off generate kar deta hai.
- **Krew Safeguard (Punch-In Date Anchor):**
  - Entire shift lifecycle hamesha **Punch-in Date (Friday)** se anchor hoti hai.
  - Saturday subah ka punch-out sirf Friday shift ka exit event hai, koi naya day record nahi. Saturday pure din clean week-off rehta hai.

---

### Breaker 7: Concurrency Race in Restricted Holiday (RH) Selection

- **The Breaker:** Employee ke paas sirf 1 Floating Holiday balance bacha hai. Usne do alag browser tabs me do alag festivals par ek sath click kar diya. Without DB lock, dono requests pass ho sakti hain aur quota limit break ho sakti hai.
- **Krew Safeguard (Atomic Lock):**
  - DB transaction with `FOR UPDATE` check: `COUNT(selected) < quota`.
  - Database-level unique constraint prevent karta hai double selection.

---

### Breaker 8: Duplicate Clone Collision on Year-End Rollover

- **The Breaker:** HR ne "Clone Holidays from 2025 to 2026" par double-click kar diya ya do admins ne ek sath click kiya. Result: Database me 28 duplicate holiday rows create ho jati hain.
- **Krew Safeguard (Idempotent Upsert):**
  - Unique index: `(calendar_id, date)`.
  - Clone query executes with `ON CONFLICT (calendar_id, date) DO NOTHING`.

---

## 5. UX Gaps in Existing HRMS & How Krew Solves Them

| Legacy HRMS UX Gap                                                        | Krew Clean Solution                                                                                  |
| :------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------- |
| **Fragmented Settings:** Week-offs Shift menu me, Holidays Leave menu me. | **Unified Calendar Hub:** Ek single page `/settings/calendar` par live visual preview ke sath.       |
| **Silent Off Mystery:** Grey circle on calendar with no explanation.      | **Explicit Semantic Badges:** `⚪ Week-Off`, `🟡 Holiday: Diwali` with tooltip showing exact reason. |
| **Checkbox Exhaustion:** HR manually clicking 1500 monthly boxes.         | **Pattern-First Central Engine:** Rule set once; 1-click override for rare exceptions.               |
| **Rigid Punch Blocking:** Red error stopping emergency logins.            | **Never Block:** Soft warning banner + automatic Comp-Off proposal.                                  |
| **Retroactive Audit Panic:** Past month salary changes on policy update.  | **Effective Dating:** Past data locked; changes apply strictly from `effectiveFrom`.                 |

---

## 6. Daily Resolution Priority Engine

Jab Krew kisi date par employee ka status evaluate karta hai, ye strict order follow hota hai:

```
1. Individual Day Override (employee_day_override)
   ↓ (If none)
2. Approved Employee Leave (leave_request)
   ↓ (If none)
3. Company Holiday (holiday / employee_holiday_selection)
   ↓ (If none)
4. Base Weekly-Off Pattern (work_calendar_policy)
   ↓ (If none)
5. Standard Working Shift (shift_template)
```

---

## 7. Phased Implementation Roadmap

```mermaid
flowchart LR
    P1["Phase 1: DB & Contracts\n(Minimal Schema & Zod)"] --> P2["Phase 2: Service & Engine\n(Resolution & Auto-Reversal)"]
    P2 --> P3["Phase 3: API & Permissions\n(Admin CRUD & Employee Endpoints)"]
    P3 --> P4["Phase 4: Admin Web UI\n(Unified /settings/calendar)"]
    P4 --> P5["Phase 5: Mobile Integration\n(Cards, Badges & Comp-off)"]
```

### Phase 1: Database & Contracts

- Clean `holiday` schema without `description` or `locationScope`:
  - `id`, `calendarId`, `name`, `code`, `date`, `category`, `reason`, `duration: "FULL_DAY"`, `isOptional`, `notifyEmployees`.
- Zod schemas in `@krew/contracts-holiday`.

### Phase 2: Domain Services & Safeguards

- Implement `HolidayService` in `packages/features/holiday/`.
- Wire into `ShiftService.resolveEmployeeDay` replacing mock data.
- Add Breaker Safeguards (Closed payroll lock, Auto-reversal hook for approved leaves, Alternate Saturday formula).

### Phase 3: REST API Routes (`apps/api`)

- CRUD routes under `/api/holidays` and `/api/holiday-calendars`.

### Phase 4: Web Admin UI (`apps/web`)

- Single unified settings screen `/settings/calendar`.
- "Add Holiday" modal with fields: `name`, `date`, `category`, `reason`, `isOptional`.

### Phase 5: Mobile App Integration (`apps/mobile`)

- Upcoming holiday card on Home bento grid and punch screen banner.
