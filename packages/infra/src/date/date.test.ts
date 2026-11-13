import { describe, expect, it } from "vitest"

import {
  DATE_PATTERN,
  DISPLAY_LOCALE,
  DISPLAY_PATTERN,
  addDays,
  addMinutesToTime,
  calculateDurationMinutes,
  compareTimes,
  createDate,
  createDateOnly,
  createTime,
  createTimeDate,
  dateToIsoDate,
  dateToIsoTime,
  dateToIsoTimestamp,
  dayOfWeekSchema,
  diffInDays,
  extractYearMonth,
  formatDisplayDate,
  formatDisplayDateTime,
  formatDisplayTime,
  formatIsoDate,
  fromEpochMs,
  getDayOfWeek,
  getDaysInMonth,
  getNthWeekdayOccurrence,
  isDateAfter,
  isDateBefore,
  isDateBetween,
  isIsoDate,
  isIsoTime,
  isSameDate,
  isTimeAfter,
  isTimeBefore,
  isTimeBetween,
  isoDateSchema,
  isoTimeSchema,
  isoTimeShortSchema,
  isoTimestampSchema,
  isoTimestampToDate,
  localToday,
  minutesToTime,
  nowUtc,
  parseIsoDate,
  timeToMinutes,
  toEpochMs,
  toIsoDate,
  toIsoTime,
  toIsoTimestamp,
  toShortTime,
  toYearMonth,
  utcToday,
  weekdayOccurrenceSchema,
  yearMonthSchema,
  type DayOfWeek,
  type WeekdayOccurrence,
} from "./index"

describe("@krew/infra/date", () => {
  describe("constants", () => {
    it("exports canonical date and time machine patterns", () => {
      expect(DATE_PATTERN.ISO_DATE).toBe("yyyy-MM-dd")
      expect(DATE_PATTERN.ISO_TIME).toBe("HH:mm:ss")
      expect(DATE_PATTERN.ISO_TIME_SHORT).toBe("HH:mm")
      expect(DATE_PATTERN.YEAR_MONTH).toBe("yyyy-MM")
    })

    it("exports locked human display patterns", () => {
      expect(DISPLAY_PATTERN.DATE).toBe("dd MMM yyyy")
      expect(DISPLAY_PATTERN.TIME).toBe("hh:mm a")
      expect(DISPLAY_PATTERN.DATE_TIME).toBe("dd MMM yyyy, hh:mm a")
    })

    it("exports canonical display locale", () => {
      expect(DISPLAY_LOCALE).toBe("en-US")
    })
  })

  describe("schemas & strict typed factories", () => {
    describe("isoDateSchema & toIsoDate & isIsoDate", () => {
      it("validates and accepts valid ISO calendar dates", () => {
        const d1 = toIsoDate("2026-11-13")
        expect(d1).toBe("2026-11-13")
        expect(isIsoDate("2026-11-13")).toBe(true)

        // Leap years
        expect(toIsoDate("2024-02-29")).toBe("2024-02-29")
        expect(toIsoDate("2000-02-29")).toBe("2000-02-29") // Century leap year
        expect(isIsoDate("2024-02-29")).toBe(true)
      })

      it("parses via zod schema safeParse successfully", () => {
        const result = isoDateSchema.safeParse("2026-11-13")
        expect(result.success).toBe(true)
        if (result.success) {
          expect(result.data).toBe("2026-11-13")
        }
      })

      it("strictly rejects malformed date strings", () => {
        expect(() => toIsoDate("13-11-2026")).toThrow()
        expect(() => toIsoDate("2026/11/13")).toThrow()
        expect(() => toIsoDate("2026-1-1")).toThrow()
        expect(() => toIsoDate("2026-11-1")).toThrow()
        expect(() => toIsoDate("2026-11-13T00:00:00Z")).toThrow()
        expect(() => toIsoDate("random-text")).toThrow()
        expect(isIsoDate("not-a-date")).toBe(false)
        expect(isIsoDate(12345)).toBe(false)
        expect(isIsoDate(null)).toBe(false)
        expect(isIsoDate(undefined)).toBe(false)
      })

      it("strictly rejects non-existent calendar dates", () => {
        expect(() => toIsoDate("2026-02-29")).toThrow() // 2026 is non-leap year
        expect(() => toIsoDate("2026-04-31")).toThrow() // April has 30 days
        expect(() => toIsoDate("2026-06-31")).toThrow() // June has 30 days
        expect(() => toIsoDate("2026-09-31")).toThrow() // September has 30 days
        expect(() => toIsoDate("2026-11-31")).toThrow() // November has 30 days
        expect(() => toIsoDate("2026-02-30")).toThrow()
        expect(() => toIsoDate("2026-13-01")).toThrow() // Invalid month 13
        expect(() => toIsoDate("2026-00-10")).toThrow() // Invalid month 0
      })
    })

    describe("isoTimeSchema & toIsoTime & isIsoTime", () => {
      it("normalizes HH:mm to strict HH:mm:00", () => {
        expect(toIsoTime("09:30")).toBe("09:30:00")
        expect(toIsoTime("00:00")).toBe("00:00:00")
        expect(toIsoTime("23:59")).toBe("23:59:00")
      })

      it("accepts valid strict 24-hour HH:mm:ss", () => {
        expect(toIsoTime("09:30:00")).toBe("09:30:00")
        expect(toIsoTime("23:59:59")).toBe("23:59:59")
        expect(toIsoTime("00:00:00")).toBe("00:00:00")
        expect(isIsoTime("09:30:00")).toBe(true)
        expect(isIsoTime("09:30")).toBe(true)
      })

      it("parses via zod schema safeParse successfully", () => {
        const res1 = isoTimeSchema.safeParse("09:30")
        expect(res1.success).toBe(true)
        if (res1.success) {
          expect(res1.data).toBe("09:30:00")
        }

        const res2 = isoTimeSchema.safeParse("14:45:30")
        expect(res2.success).toBe(true)
        if (res2.success) {
          expect(res2.data).toBe("14:45:30")
        }
      })

      it("strictly rejects invalid times", () => {
        expect(() => toIsoTime("24:00")).toThrow()
        expect(() => toIsoTime("24:00:00")).toThrow()
        expect(() => toIsoTime("25:00:00")).toThrow()
        expect(() => toIsoTime("12:60")).toThrow()
        expect(() => toIsoTime("12:00:60")).toThrow()
        expect(() => toIsoTime("9:30")).toThrow()
        expect(() => toIsoTime("9:3")).toThrow()
        expect(isIsoTime("invalid")).toBe(false)
        expect(isIsoTime(null)).toBe(false)
      })
    })

    describe("isoTimeShortSchema", () => {
      it("normalizes HH:mm:ss to short HH:mm", () => {
        expect(isoTimeShortSchema.parse("09:30:00")).toBe("09:30")
        expect(isoTimeShortSchema.parse("18:45")).toBe("18:45")
      })

      it("rejects invalid time format", () => {
        expect(() => isoTimeShortSchema.parse("25:00")).toThrow()
        expect(() => isoTimeShortSchema.parse("12:60")).toThrow()
      })
    })

    describe("yearMonthSchema & toYearMonth", () => {
      it("validates and parses valid yyyy-MM", () => {
        expect(toYearMonth("2026-11")).toBe("2026-11")
        expect(toYearMonth("2024-02")).toBe("2024-02")

        const result = yearMonthSchema.safeParse("2026-11")
        expect(result.success).toBe(true)
      })

      it("strictly rejects invalid format or out-of-range months", () => {
        expect(() => toYearMonth("2026-13")).toThrow()
        expect(() => toYearMonth("2026-00")).toThrow()
        expect(() => toYearMonth("2026/11")).toThrow()
        expect(() => toYearMonth("2026-1")).toThrow()
        expect(() => toYearMonth("invalid")).toThrow()
      })
    })

    describe("isoTimestampSchema & toIsoTimestamp", () => {
      it("accepts valid ISO-8601 timestamps", () => {
        expect(toIsoTimestamp("2026-11-13T10:46:02.000Z")).toBe(
          "2026-11-13T10:46:02.000Z"
        )
        expect(toIsoTimestamp("2026-11-13T16:16:02+05:30")).toBe(
          "2026-11-13T16:16:02+05:30"
        )
        const parsed = isoTimestampSchema.safeParse("2026-11-13T10:46:02Z")
        expect(parsed.success).toBe(true)
      })

      it("strictly rejects non-ISO timestamps", () => {
        expect(() => toIsoTimestamp("not-a-timestamp")).toThrow()
        expect(() => toIsoTimestamp("2026-11-13")).toThrow()
        expect(() => toIsoTimestamp("2026-11-13 10:46:02")).toThrow()
      })
    })

    describe("dayOfWeekSchema", () => {
      it("accepts integer values from 0 to 6", () => {
        for (let i = 0; i <= 6; i++) {
          expect(dayOfWeekSchema.parse(i)).toBe(i as DayOfWeek)
        }
      })

      it("rejects invalid day numbers and types", () => {
        expect(() => dayOfWeekSchema.parse(-1)).toThrow()
        expect(() => dayOfWeekSchema.parse(7)).toThrow()
        expect(() => dayOfWeekSchema.parse(1.5)).toThrow()
        expect(() => dayOfWeekSchema.parse("1")).toThrow()
      })
    })

    describe("weekdayOccurrenceSchema", () => {
      it("accepts integer values from 1 to 5", () => {
        for (let i = 1; i <= 5; i++) {
          expect(weekdayOccurrenceSchema.parse(i)).toBe(i as WeekdayOccurrence)
        }
      })

      it("rejects invalid occurrence numbers and types", () => {
        expect(() => weekdayOccurrenceSchema.parse(0)).toThrow()
        expect(() => weekdayOccurrenceSchema.parse(6)).toThrow()
        expect(() => weekdayOccurrenceSchema.parse(-1)).toThrow()
        expect(() => weekdayOccurrenceSchema.parse("2")).toThrow()
      })
    })
  })

  describe("pure calendar operations (zero timezone drift)", () => {
    it("creates Date objects and strict IsoDateString via createDate", () => {
      const date = createDate(2026, 11, 13)
      expect(date.getUTCFullYear()).toBe(2026)
      expect(date.getUTCMonth()).toBe(10)
      expect(date.getUTCDate()).toBe(13)
      expect(dateToIsoDate(date)).toBe("2026-11-13")
    })

    it("accepts Date objects directly across calendar functions", () => {
      const d1 = createDate(2026, 11, 10)
      const d2 = createDate(2026, 11, 20)

      expect(getDayOfWeek(d1)).toBe(2) // Tuesday
      expect(diffInDays(d1, d2)).toBe(10)
      expect(isDateBefore(d1, d2)).toBe(true)
      expect(isDateAfter(d2, d1)).toBe(true)
      expect(addDays(d1, 5)).toBe("2026-11-15")
    })

    it("round-trips parseIsoDate and formatIsoDate with zero drift", () => {
      const original = toIsoDate("2026-11-13")
      const date = parseIsoDate(original)
      expect(formatIsoDate(date)).toBe(original)
    })

    it("creates strict date strings from numeric parts with zero-padding", () => {
      expect(createDateOnly(2026, 11, 13)).toBe("2026-11-13")
      expect(createDateOnly(2026, 5, 4)).toBe("2026-05-04")
      expect(createDateOnly(2026, 1, 1)).toBe("2026-01-01")
    })

    it("calculates day of week accurately (0=Sun to 6=Sat)", () => {
      expect(getDayOfWeek(toIsoDate("2026-11-08"))).toBe(0) // Sunday
      expect(getDayOfWeek(toIsoDate("2026-11-09"))).toBe(1) // Monday
      expect(getDayOfWeek(toIsoDate("2026-11-10"))).toBe(2) // Tuesday
      expect(getDayOfWeek(toIsoDate("2026-11-11"))).toBe(3) // Wednesday
      expect(getDayOfWeek(toIsoDate("2026-11-12"))).toBe(4) // Thursday
      expect(getDayOfWeek(toIsoDate("2026-11-13"))).toBe(5) // Friday
      expect(getDayOfWeek(toIsoDate("2026-11-14"))).toBe(6) // Saturday
    })

    it("calculates nth weekday occurrence in month (1st through 5th Saturday)", () => {
      // October 2026 has 5 Saturdays: 3rd, 10th, 17th, 24th, 31st
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-03"))).toBe(1)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-10"))).toBe(2)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-17"))).toBe(3)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-24"))).toBe(4)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-31"))).toBe(5)

      // Formula boundaries: ceil(dayOfMonth / 7)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-01"))).toBe(1)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-07"))).toBe(1)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-08"))).toBe(2)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-14"))).toBe(2)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-15"))).toBe(3)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-21"))).toBe(3)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-22"))).toBe(4)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-28"))).toBe(4)
      expect(getNthWeekdayOccurrence(toIsoDate("2026-10-29"))).toBe(5)
    })

    it("adds days safely across month and leap year boundaries", () => {
      expect(addDays(toIsoDate("2026-02-28"), 1)).toBe("2026-03-01")
      expect(addDays(toIsoDate("2028-02-28"), 1)).toBe("2028-02-29") // Leap year
      expect(addDays(toIsoDate("2028-02-29"), 1)).toBe("2028-03-01")
      expect(addDays(toIsoDate("2026-12-31"), 1)).toBe("2027-01-01")
      expect(addDays(toIsoDate("2026-01-01"), -1)).toBe("2025-12-31")
      expect(addDays(toIsoDate("2028-03-01"), -1)).toBe("2028-02-29")
    })

    it("calculates difference in days accurately", () => {
      expect(diffInDays(toIsoDate("2026-11-10"), toIsoDate("2026-11-20"))).toBe(
        10
      )
      expect(diffInDays(toIsoDate("2026-11-20"), toIsoDate("2026-11-10"))).toBe(
        -10
      )
      expect(diffInDays(toIsoDate("2026-11-10"), toIsoDate("2026-11-10"))).toBe(
        0
      )
      expect(diffInDays(toIsoDate("2026-02-25"), toIsoDate("2026-03-05"))).toBe(
        8
      )
    })

    it("returns all days in a month", () => {
      const feb2026 = getDaysInMonth(toYearMonth("2026-02"))
      expect(feb2026.length).toBe(28)
      expect(feb2026[0]).toBe("2026-02-01")
      expect(feb2026[27]).toBe("2026-02-28")

      const feb2028 = getDaysInMonth(toYearMonth("2028-02"))
      expect(feb2028.length).toBe(29)
      expect(feb2028[28]).toBe("2028-02-29")

      const apr2026 = getDaysInMonth(toYearMonth("2026-04"))
      expect(apr2026.length).toBe(30)
      expect(apr2026[29]).toBe("2026-04-30")

      const oct2026 = getDaysInMonth(toYearMonth("2026-10"))
      expect(oct2026.length).toBe(31)
      expect(oct2026[30]).toBe("2026-10-31")
    })

    it("compares dates with strict ordering", () => {
      const d1 = toIsoDate("2026-11-12")
      const d2 = toIsoDate("2026-11-13")
      const d3 = toIsoDate("2026-11-14")

      expect(isDateBefore(d1, d2)).toBe(true)
      expect(isDateBefore(d2, d1)).toBe(false)
      expect(isDateAfter(d3, d2)).toBe(true)
      expect(isSameDate(d2, d2)).toBe(true)
      expect(isSameDate(d1, d2)).toBe(false)
      expect(isDateBetween(d2, d1, d3)).toBe(true)
      expect(isDateBetween(d1, d1, d3)).toBe(true) // Inclusive
      expect(isDateBetween(d3, d1, d3)).toBe(true) // Inclusive
      expect(isDateBetween(toIsoDate("2026-11-15"), d1, d3)).toBe(false)
      expect(isDateBetween(toIsoDate("2026-11-11"), d1, d3)).toBe(false)
    })

    it("extracts YearMonth correctly", () => {
      expect(extractYearMonth(toIsoDate("2026-11-13"))).toBe("2026-11")
    })

    it("generates localToday and utcToday formatted as IsoDateString", () => {
      const fixedDate = new Date(Date.UTC(2026, 10, 13, 15, 30, 0))
      expect(utcToday(fixedDate)).toBe("2026-11-13")

      const todayStr = localToday()
      expect(isIsoDate(todayStr)).toBe(true)
    })
  })

  describe("pure 24-hour time math", () => {
    it("creates strict IsoTimeString via Date objects without string parsing", () => {
      const t1 = createTime(9, 30)
      expect(t1).toBe("09:30:00")

      const t2 = createTime(18, 30)
      expect(t2).toBe("18:30:00")

      const t3 = createTime(0, 0)
      expect(t3).toBe("00:00:00")

      const tDate = createTimeDate(14, 45)
      expect(dateToIsoTime(tDate)).toBe("14:45:00")
    })

    it("accepts Date objects directly in time math utilities", () => {
      const d1 = createTimeDate(9, 0)
      const d2 = createTimeDate(18, 0)

      expect(timeToMinutes(d1)).toBe(540)
      expect(timeToMinutes(d2)).toBe(1080)
      expect(isTimeBefore(d1, d2)).toBe(true)
      expect(isTimeAfter(d2, d1)).toBe(true)
      expect(calculateDurationMinutes(d1, d2)).toBe(540)
      expect(toShortTime(d1)).toBe("09:00")
    })

    it("converts between 24-hour time strings and total minutes", () => {
      expect(timeToMinutes(toIsoTime("09:30:00"))).toBe(570)
      expect(timeToMinutes(toIsoTime("00:00:00"))).toBe(0)
      expect(timeToMinutes(toIsoTime("23:59:00"))).toBe(1439)

      expect(minutesToTime(570)).toBe("09:30:00")
      expect(minutesToTime(0)).toBe("00:00:00")
      expect(minutesToTime(1439)).toBe("23:59:00")
      // Rollover tests
      expect(minutesToTime(1445)).toBe("00:05:00")
      expect(minutesToTime(-15)).toBe("23:45:00")
    })

    it("compares times", () => {
      const t1 = toIsoTime("09:00:00")
      const t2 = toIsoTime("10:00:00")
      const t3 = toIsoTime("09:00:00")

      expect(compareTimes(t1, t2)).toBeLessThan(0)
      expect(compareTimes(t2, t1)).toBeGreaterThan(0)
      expect(compareTimes(t1, t3)).toBe(0)
      expect(isTimeBefore(t1, t2)).toBe(true)
      expect(isTimeAfter(t2, t1)).toBe(true)
    })

    it("accurately handles isTimeBetween for both daytime and overnight shifts", () => {
      const startDay = toIsoTime("09:00:00")
      const endDay = toIsoTime("18:00:00")

      // Regular daytime shift
      expect(isTimeBetween(toIsoTime("10:00:00"), startDay, endDay)).toBe(true)
      expect(isTimeBetween(toIsoTime("09:00:00"), startDay, endDay)).toBe(true) // Inclusive
      expect(isTimeBetween(toIsoTime("18:00:00"), startDay, endDay)).toBe(true) // Inclusive
      expect(isTimeBetween(toIsoTime("08:59:00"), startDay, endDay)).toBe(false)
      expect(isTimeBetween(toIsoTime("18:01:00"), startDay, endDay)).toBe(false)

      // Overnight shift: 22:00 to 06:00
      const startNight = toIsoTime("22:00:00")
      const endNight = toIsoTime("06:00:00")

      expect(isTimeBetween(toIsoTime("23:00:00"), startNight, endNight)).toBe(
        true
      )
      expect(isTimeBetween(toIsoTime("00:00:00"), startNight, endNight)).toBe(
        true
      )
      expect(isTimeBetween(toIsoTime("02:00:00"), startNight, endNight)).toBe(
        true
      )
      expect(isTimeBetween(toIsoTime("06:00:00"), startNight, endNight)).toBe(
        true
      )
      expect(isTimeBetween(toIsoTime("22:00:00"), startNight, endNight)).toBe(
        true
      )
      expect(isTimeBetween(toIsoTime("12:00:00"), startNight, endNight)).toBe(
        false
      )
      expect(isTimeBetween(toIsoTime("07:00:00"), startNight, endNight)).toBe(
        false
      )
      expect(isTimeBetween(toIsoTime("21:59:00"), startNight, endNight)).toBe(
        false
      )

      // Identical start and end time (24h shift or single point in time)
      const sameTime = toIsoTime("12:00:00")
      expect(isTimeBetween(sameTime, sameTime, sameTime)).toBe(true)
      expect(isTimeBetween(toIsoTime("12:01:00"), sameTime, sameTime)).toBe(
        false
      )
    })

    it("calculates duration minutes for daytime and overnight shifts", () => {
      // 09:30 to 18:30 = 9 hours = 540 minutes
      expect(
        calculateDurationMinutes(toIsoTime("09:30:00"), toIsoTime("18:30:00"))
      ).toBe(540)

      // 22:00 to 06:00 = 8 hours = 480 minutes
      expect(
        calculateDurationMinutes(toIsoTime("22:00:00"), toIsoTime("06:00:00"))
      ).toBe(480)

      // 20:00 to 04:30 = 8.5 hours = 510 minutes
      expect(
        calculateDurationMinutes(toIsoTime("20:00:00"), toIsoTime("04:30:00"))
      ).toBe(510)

      // Equal times = 0 duration
      expect(
        calculateDurationMinutes(toIsoTime("10:00:00"), toIsoTime("10:00:00"))
      ).toBe(0)
    })

    it("adds minutes with clean 24-hour rollover", () => {
      expect(addMinutesToTime(toIsoTime("09:30:00"), 15)).toBe("09:45:00")
      expect(addMinutesToTime(toIsoTime("23:45:00"), 30)).toBe("00:15:00")
      expect(addMinutesToTime(toIsoTime("00:15:00"), -30)).toBe("23:45:00")
      expect(addMinutesToTime(toIsoTime("10:00:00"), 1440)).toBe("10:00:00")
    })

    it("converts to short time", () => {
      expect(toShortTime(toIsoTime("09:30:00"))).toBe("09:30")
      expect(toShortTime(toIsoTime("23:59:59"))).toBe("23:59")
    })
  })

  describe("timestamp primitives", () => {
    it("generates nowUtc as valid ISO-8601 UTC timestamp", () => {
      const now = nowUtc()
      expect(now).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
      expect(isoTimestampSchema.safeParse(now).success).toBe(true)
    })

    it("converts between timestamp and epoch ms accurately", () => {
      const ts = toIsoTimestamp("2026-11-13T10:46:02.000Z")
      const epochMs = toEpochMs(ts)
      expect(epochMs).toBe(1794566762000)

      const roundTripped = fromEpochMs(epochMs)
      expect(roundTripped).toBe("2026-11-13T10:46:02.000Z")
    })

    it("converts between timestamp string and Date object", () => {
      const ts = toIsoTimestamp("2026-11-13T10:46:02.000Z")
      const date = isoTimestampToDate(ts)
      expect(date.getUTCFullYear()).toBe(2026)
      expect(date.getUTCMonth()).toBe(10) // 0-indexed November
      expect(date.getUTCDate()).toBe(13)
      expect(date.getUTCHours()).toBe(10)
      expect(date.getUTCMinutes()).toBe(46)

      expect(dateToIsoTimestamp(date)).toBe("2026-11-13T10:46:02.000Z")
    })

    it("toIsoTimestamp safely parses numbers and Date objects", () => {
      const d = new Date(Date.UTC(2026, 10, 13, 10, 46, 2))
      expect(toIsoTimestamp(d)).toBe("2026-11-13T10:46:02.000Z")
      expect(toIsoTimestamp(d.getTime())).toBe("2026-11-13T10:46:02.000Z")
    })
  })

  describe("locked human-facing display formatters", () => {
    it("formats display date strictly to 'dd MMM yyyy' from date strings, timestamps, and numbers", () => {
      expect(formatDisplayDate(toIsoDate("2026-11-13"))).toBe("13 Nov 2026")
      expect(formatDisplayDate(toIsoDate("2026-01-01"))).toBe("01 Jan 2026")
      expect(formatDisplayDate(toIsoDate("2026-08-15"))).toBe("15 Aug 2026")

      // Timestamp string parsing on UI
      expect(formatDisplayDate("2026-11-13T10:46:02.000Z")).toBe("13 Nov 2026")

      // Epoch timestamp number parsing on UI
      const epochMs = new Date(Date.UTC(2026, 10, 13, 12, 0, 0)).getTime()
      expect(formatDisplayDate(epochMs)).toBe("13 Nov 2026")

      // Supports Date object input directly
      const d = new Date(2026, 10, 13)
      expect(formatDisplayDate(d)).toBe("13 Nov 2026")
    })

    it("formats display time strictly to 'hh:mm a'", () => {
      expect(formatDisplayTime(toIsoTime("09:30:00"))).toBe("09:30 AM")
      expect(formatDisplayTime(toIsoTime("13:45:00"))).toBe("01:45 PM")
      expect(formatDisplayTime(toIsoTime("00:00:00"))).toBe("12:00 AM")
      expect(formatDisplayTime(toIsoTime("23:59:59"))).toBe("11:59 PM")
      expect(formatDisplayTime(toIsoTime("12:00:00"))).toBe("12:00 PM")

      // Supports Date object input directly
      const d = new Date(2000, 0, 1, 15, 45)
      expect(formatDisplayTime(d)).toBe("03:45 PM")
    })

    it("formats display datetime strictly to 'dd MMM yyyy, hh:mm a'", () => {
      const ts = toIsoTimestamp("2026-11-13T10:46:02.000Z")
      const formatted = formatDisplayDateTime(ts)
      expect(formatted).toMatch(/13 Nov 2026/)

      // Supports Date object directly
      const date = new Date(2026, 10, 13, 10, 46)
      expect(formatDisplayDateTime(date)).toMatch(/13 Nov 2026/)
    })
  })
})
