import type { AvailabilitySnapshot, DateOverride, TimeInterval, WeeklySchedule } from '../types/availability'

export const WEEKDAYS_MON_FIRST = [
  { label: 'Monday', short: 'Mon', value: 1 },
  { label: 'Tuesday', short: 'Tue', value: 2 },
  { label: 'Wednesday', short: 'Wed', value: 3 },
  { label: 'Thursday', short: 'Thu', value: 4 },
  { label: 'Friday', short: 'Fri', value: 5 },
  { label: 'Saturday', short: 'Sat', value: 6 },
  { label: 'Sunday', short: 'Sun', value: 0 },
] as const

export function emptyWeeklySchedule(): WeeklySchedule {
  return { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
}

export function sortIntervals(intervals: TimeInterval[]): TimeInterval[] {
  return [...intervals].sort((a, b) => a.start_time.localeCompare(b.start_time))
}

export function validateIntervalsList(
  intervals: TimeInterval[],
  contextLabel: string
): string | null {
  for (const item of intervals) {
    if (!item.start_time || !item.end_time) {
      return `${contextLabel}: Start and end times are required.`
    }
    if (item.end_time <= item.start_time) {
      return `${contextLabel}: End time (${item.end_time}) must be later than start time (${item.start_time}).`
    }
  }

  const sorted = sortIntervals(intervals)
  for (let i = 1; i < sorted.length; i++) {
    if (
      sorted[i].start_time === sorted[i - 1].start_time &&
      sorted[i].end_time === sorted[i - 1].end_time
    ) {
      return `${contextLabel}: Duplicate slot ${sorted[i].start_time}–${sorted[i].end_time}.`
    }
    if (sorted[i].start_time < sorted[i - 1].end_time) {
      return `${contextLabel}: Slots ${sorted[i - 1].start_time}–${sorted[i - 1].end_time} and ${sorted[i].start_time}–${sorted[i].end_time} overlap.`
    }
  }

  return null
}

export function validateWeeklySchedule(schedule: WeeklySchedule): {
  valid: boolean
  errorsByDay: Record<number, string>
  firstError: string | null
} {
  const errorsByDay: Record<number, string> = {}
  let firstError: string | null = null

  for (const day of WEEKDAYS_MON_FIRST) {
    const err = validateIntervalsList(schedule[day.value] || [], day.label)
    if (err) {
      errorsByDay[day.value] = err
      if (!firstError) firstError = err
    }
  }

  return {
    valid: firstError === null,
    errorsByDay,
    firstError,
  }
}

export function validateDateOverrides(overrides: DateOverride[]): {
  valid: boolean
  errorsByDate: Record<string, string>
  firstError: string | null
} {
  const errorsByDate: Record<string, string> = {}
  let firstError: string | null = null

  for (const ov of overrides) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ov.exception_date)) {
      const msg = 'Invalid date format.'
      errorsByDate[ov.exception_date] = msg
      if (!firstError) firstError = msg
      continue
    }

    if (ov.is_available) {
      if (!ov.custom_slots || ov.custom_slots.length === 0) {
        const msg = `${ov.exception_date}: Add at least one time slot or mark as unavailable.`
        errorsByDate[ov.exception_date] = msg
        if (!firstError) firstError = msg
        continue
      }
      const err = validateIntervalsList(ov.custom_slots, ov.exception_date)
      if (err) {
        errorsByDate[ov.exception_date] = err
        if (!firstError) firstError = err
      }
    }
  }

  return {
    valid: firstError === null,
    errorsByDate,
    firstError,
  }
}

export function serializeWeeklyRules(
  schedule: WeeklySchedule
): Array<{ weekday: number; start_time: string; end_time: string }> {
  return WEEKDAYS_MON_FIRST.flatMap((day) =>
    sortIntervals(schedule[day.value] || []).map((interval) => ({
      weekday: day.value,
      start_time: interval.start_time.slice(0, 5),
      end_time: interval.end_time.slice(0, 5),
    }))
  )
}

export function deserializeWeeklyRules(
  rows: Array<{ weekday: number; start_time: string; end_time: string }>
): WeeklySchedule {
  const next = emptyWeeklySchedule()
  for (const r of rows) {
    const day = Number(r.weekday)
    if (day >= 0 && day <= 6) {
      next[day] = [
        ...(next[day] || []),
        {
          start_time: String(r.start_time).slice(0, 5),
          end_time: String(r.end_time).slice(0, 5),
        },
      ]
    }
  }
  for (let d = 0; d <= 6; d++) {
    next[d] = sortIntervals(next[d])
  }
  return next
}

export function normalizeSnapshot(snap: AvailabilitySnapshot): AvailabilitySnapshot {
  const normalizedWeekly = emptyWeeklySchedule()
  for (let d = 0; d <= 6; d++) {
    normalizedWeekly[d] = sortIntervals(
      (snap.weekly_rules[d] || []).map((i) => ({
        start_time: i.start_time.slice(0, 5),
        end_time: i.end_time.slice(0, 5),
      }))
    )
  }

  const normalizedExceptions = [...(snap.exceptions || [])]
    .sort((a, b) => a.exception_date.localeCompare(b.exception_date))
    .map((ov) => ({
      exception_date: ov.exception_date,
      is_available: Boolean(ov.is_available),
      custom_slots: ov.is_available
        ? sortIntervals(
            (ov.custom_slots || []).map((s) => ({
              start_time: s.start_time.slice(0, 5),
              end_time: s.end_time.slice(0, 5),
            }))
          )
        : [],
    }))

  return {
    duration_minutes: Number(snap.duration_minutes),
    notice_hours: Number(snap.notice_hours),
    buffer_minutes: Number(snap.buffer_minutes),
    weekly_rules: normalizedWeekly,
    exceptions: normalizedExceptions,
  }
}

export function snapshotsEqual(a: AvailabilitySnapshot, b: AvailabilitySnapshot): boolean {
  return JSON.stringify(normalizeSnapshot(a)) === JSON.stringify(normalizeSnapshot(b))
}
