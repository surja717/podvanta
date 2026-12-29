import { useState } from 'react'
import { Copy, Plus, Trash2, Check, AlertCircle } from 'lucide-react'
import { Card } from '../ui/Card'
import { WEEKDAYS_MON_FIRST } from '../../lib/availabilityUtils'
import type { WeeklySchedule } from '../../types/availability'

interface WeeklyScheduleSectionProps {
  schedule: WeeklySchedule
  errorsByDay: Record<number, string>
  onChange: (next: WeeklySchedule) => void
}

export function WeeklyScheduleSection({
  schedule,
  errorsByDay,
  onChange,
}: WeeklyScheduleSectionProps) {
  const [copySourceDay, setCopySourceDay] = useState<number | null>(null)
  const [copyTargets, setCopyTargets] = useState<number[]>([])

  const toggleDay = (dayValue: number) => {
    const current = schedule[dayValue] || []
    if (current.length > 0) {
      onChange({ ...schedule, [dayValue]: [] })
    } else {
      onChange({
        ...schedule,
        [dayValue]: [{ start_time: '09:00', end_time: '17:00' }],
      })
    }
  }

  const addSlot = (dayValue: number) => {
    const current = schedule[dayValue] || []
    const last = current[current.length - 1]
    const defaultStart = last && last.end_time < '22:00' ? last.end_time : '09:00'
    const defaultEnd =
      defaultStart < '17:00'
        ? '17:00'
        : defaultStart < '22:00'
          ? '22:00'
          : '23:00'
    onChange({
      ...schedule,
      [dayValue]: [...current, { start_time: defaultStart, end_time: defaultEnd }],
    })
  }

  const removeSlot = (dayValue: number, index: number) => {
    onChange({
      ...schedule,
      [dayValue]: (schedule[dayValue] || []).filter((_, i) => i !== index),
    })
  }

  const updateSlot = (
    dayValue: number,
    index: number,
    field: 'start_time' | 'end_time',
    value: string
  ) => {
    onChange({
      ...schedule,
      [dayValue]: (schedule[dayValue] || []).map((slot, i) =>
        i === index ? { ...slot, [field]: value } : slot
      ),
    })
  }

  const openCopyModal = (dayValue: number) => {
    setCopySourceDay(dayValue)
    setCopyTargets([])
  }

  const toggleCopyTarget = (dayValue: number) => {
    setCopyTargets((prev) =>
      prev.includes(dayValue) ? prev.filter((d) => d !== dayValue) : [...prev, dayValue]
    )
  }

  const selectWeekdays = () => {
    if (copySourceDay === null) return
    setCopyTargets([1, 2, 3, 4, 5].filter((d) => d !== copySourceDay))
  }

  const applyCopy = () => {
    if (copySourceDay === null || copyTargets.length === 0) return
    const sourceSlots = (schedule[copySourceDay] || []).map((s) => ({ ...s }))
    const next = { ...schedule }
    for (const target of copyTargets) {
      next[target] = sourceSlots.map((s) => ({ ...s }))
    }
    onChange(next)
    setCopySourceDay(null)
    setCopyTargets([])
  }

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-[#111827]">
            Weekly Schedule
          </h2>
          <p className="text-xs text-[#4B5563] mt-0.5">
            Toggle days on or off, add multiple time windows, or copy a day&apos;s hours to other days.
          </p>
        </div>
      </div>

      <div className="divide-y divide-[#E5E7EB]">
        {WEEKDAYS_MON_FIRST.map((day) => {
          const slots = schedule[day.value] || []
          const isAvailable = slots.length > 0
          const dayError = errorsByDay[day.value]

          return (
            <div key={day.value} className="py-3.5 first:pt-1 last:pb-1 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                {/* Day toggle + label */}
                <div className="flex items-center gap-3 min-w-[140px] pt-1">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isAvailable}
                    aria-label={`Toggle ${day.label}`}
                    onClick={() => toggleDay(day.value)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:ring-offset-1 ${
                      isAvailable ? 'bg-[#22C55E]' : 'bg-[#D1D5DB]'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                        isAvailable ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span
                    className={`text-sm font-semibold ${
                      isAvailable ? 'text-[#111827]' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>

                {/* Slots or Unavailable indicator */}
                <div className="flex-1 space-y-2">
                  {!isAvailable ? (
                    <div className="flex items-center justify-between py-1">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#F3F4F6] text-[#6B7280]">
                        Unavailable
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {slots.map((slot, idx) => (
                        <div key={idx} className="flex flex-wrap items-center gap-2">
                          <input
                            type="time"
                            value={slot.start_time}
                            onChange={(e) =>
                              updateSlot(day.value, idx, 'start_time', e.target.value)
                            }
                            aria-label={`${day.label} start time ${idx + 1}`}
                            className="px-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                          />
                          <span className="text-xs text-[#6B7280]">to</span>
                          <input
                            type="time"
                            value={slot.end_time}
                            onChange={(e) =>
                              updateSlot(day.value, idx, 'end_time', e.target.value)
                            }
                            aria-label={`${day.label} end time ${idx + 1}`}
                            className="px-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                          />
                          <button
                            type="button"
                            onClick={() => removeSlot(day.value, idx)}
                            title="Remove slot"
                            aria-label={`Remove ${day.label} slot ${idx + 1}`}
                            className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Day actions */}
                {isAvailable && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => addSlot(day.value)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add slot
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copySourceDay === day.value
                          ? setCopySourceDay(null)
                          : openCopyModal(day.value)
                      }
                      title="Copy this day's schedule to other days"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#4B5563] bg-[#F9FAFB] hover:bg-[#F3F4F6] border border-[#E5E7EB] transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </button>
                  </div>
                )}
              </div>

              {/* Inline copy-to-days panel */}
              {copySourceDay === day.value && (
                <div className="ml-0 sm:ml-[152px] p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#15803D]">
                      Copy {day.label}&apos;s hours to:
                    </span>
                    <button
                      type="button"
                      onClick={selectWeekdays}
                      className="text-xs font-semibold text-[#15803D] underline hover:no-underline cursor-pointer"
                    >
                      Select all weekdays
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {WEEKDAYS_MON_FIRST.filter((d) => d.value !== day.value).map((target) => {
                      const selected = copyTargets.includes(target.value)
                      return (
                        <button
                          key={target.value}
                          type="button"
                          onClick={() => toggleCopyTarget(target.value)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#22C55E] text-white border-[#22C55E]'
                              : 'bg-white text-[#374151] border-[#D1D5DB] hover:border-[#22C55E]'
                          }`}
                        >
                          {target.short}
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={copyTargets.length === 0}
                      onClick={applyCopy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#22C55E] text-white hover:bg-[#16A34A] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Apply to {copyTargets.length || 0} day{copyTargets.length === 1 ? '' : 's'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCopySourceDay(null)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[#4B5563] hover:bg-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Day validation error */}
              {dayError && (
                <div className="ml-0 sm:ml-[152px] flex items-center gap-1.5 text-xs text-red-600 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{dayError}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
