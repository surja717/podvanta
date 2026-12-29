export interface TimeInterval {
  start_time: string
  end_time: string
}

export type WeeklySchedule = Record<number, TimeInterval[]>

export interface DateOverride {
  exception_date: string
  is_available: boolean
  custom_slots: TimeInterval[]
}

export interface AvailabilitySnapshot {
  duration_minutes: number
  notice_hours: number
  buffer_minutes: number
  weekly_rules: WeeklySchedule
  exceptions: DateOverride[]
}

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export interface PodcastOption {
  id: string
  title: string
  slug: string
  duration_minutes: number
  notice_hours: number
  buffer_minutes: number
}
