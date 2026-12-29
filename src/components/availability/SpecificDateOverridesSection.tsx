import { useState } from 'react'
import { Calendar as CalendarIcon, Plus, Trash2, Edit2, AlertCircle, Ban, Clock } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { validateIntervalsList } from '../../lib/availabilityUtils'
import type { DateOverride, TimeInterval } from '../../types/availability'

interface SpecificDateOverridesSectionProps {
  overrides: DateOverride[]
  errorsByDate: Record<string, string>
  onChange: (next: DateOverride[]) => void
}

function formatDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return dateStr
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function SpecificDateOverridesSection({
  overrides,
  errorsByDate,
  onChange,
}: SpecificDateOverridesSectionProps) {
  const todayIso = new Date().toISOString().slice(0, 10)
  const [selectedDate, setSelectedDate] = useState(todayIso)
  const [mode, setMode] = useState<'unavailable' | 'custom'>('unavailable')
  const [customSlots, setCustomSlots] = useState<TimeInterval[]>([
    { start_time: '10:00', end_time: '14:00' },
  ])
  const [formError, setFormError] = useState<string | null>(null)
  const [editingDate, setEditingDate] = useState<string | null>(null)

  const handleAddSlot = () => {
    setFormError(null)
    setCustomSlots((prev) => [...prev, { start_time: '15:00', end_time: '17:00' }])
  }

  const handleRemoveSlot = (idx: number) => {
    setFormError(null)
    setCustomSlots((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleUpdateSlot = (idx: number, field: 'start_time' | 'end_time', value: string) => {
    setFormError(null)
    setCustomSlots((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    )
  }

  const handleSaveOverride = () => {
    setFormError(null)
    if (!selectedDate) {
      setFormError('Please select a date.')
      return
    }

    if (mode === 'custom') {
      if (customSlots.length === 0) {
        setFormError('Add at least one time slot or mark the date unavailable.')
        return
      }
      const err = validateIntervalsList(customSlots, selectedDate)
      if (err) {
        setFormError(err)
        return
      }
    }

    const nextOverride: DateOverride = {
      exception_date: selectedDate,
      is_available: mode === 'custom',
      custom_slots: mode === 'custom' ? customSlots.map((s) => ({ ...s })) : [],
    }

    const filtered = overrides.filter((o) => o.exception_date !== selectedDate)
    const next = [...filtered, nextOverride].sort((a, b) =>
      a.exception_date.localeCompare(b.exception_date)
    )
    onChange(next)
    setEditingDate(null)
  }

  const handleEditOverride = (ov: DateOverride) => {
    setFormError(null)
    setSelectedDate(ov.exception_date)
    setEditingDate(ov.exception_date)
    if (ov.is_available && ov.custom_slots.length > 0) {
      setMode('custom')
      setCustomSlots(ov.custom_slots.map((s) => ({ ...s })))
    } else {
      setMode('unavailable')
      setCustomSlots([{ start_time: '10:00', end_time: '14:00' }])
    }
  }

  const handleRemoveOverride = (dateStr: string) => {
    onChange(overrides.filter((o) => o.exception_date !== dateStr))
    if (editingDate === dateStr) {
      setEditingDate(null)
    }
  }

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="font-display text-lg font-bold text-[#111827]">
          Specific Date Overrides
        </h2>
        <p className="text-xs text-[#4B5563] mt-0.5">
          Override your normal weekly schedule for holidays, travel, or special recording days.
        </p>
      </div>

      {/* Add / Edit Override Form */}
      <div className="p-4 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">
              Select Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={selectedDate}
                min={todayIso}
                onChange={(e) => {
                  setSelectedDate(e.target.value)
                  setFormError(null)
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">
              Availability Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('unavailable')
                  setFormError(null)
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  mode === 'unavailable'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-[#F3F4F6]'
                }`}
              >
                <Ban className="w-3.5 h-3.5" />
                Unavailable
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('custom')
                  setFormError(null)
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  mode === 'custom'
                    ? 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]'
                    : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-[#F3F4F6]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                Custom hours
              </button>
            </div>
          </div>
        </div>

        {mode === 'custom' && (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#374151]">
                Custom Time Slots for {selectedDate}
              </span>
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add slot
              </button>
            </div>
            <div className="space-y-2">
              {customSlots.map((slot, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <input
                    type="time"
                    value={slot.start_time}
                    onChange={(e) => handleUpdateSlot(idx, 'start_time', e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                  <span className="text-xs text-[#6B7280]">to</span>
                  <input
                    type="time"
                    value={slot.end_time}
                    onChange={(e) => handleUpdateSlot(idx, 'end_time', e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                  {customSlots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {formError && (
          <div className="flex items-center gap-1.5 text-xs text-red-600 font-medium">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button type="button" size="sm" onClick={handleSaveOverride}>
            <Plus className="w-4 h-4" />
            {editingDate === selectedDate ? 'Update Override' : 'Add Override'}
          </Button>
          {editingDate && (
            <button
              type="button"
              onClick={() => setEditingDate(null)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[#4B5563] hover:bg-white cursor-pointer"
            >
              Cancel edit
            </button>
          )}
        </div>
      </div>

      {/* Upcoming Overrides List */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
          Configured Date Overrides ({overrides.length})
        </h3>

        {overrides.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-[#E5E7EB] text-center text-xs text-[#6B7280]">
            <CalendarIcon className="w-5 h-5 mx-auto mb-1.5 text-[#9CA3AF]" />
            No date overrides set. Your weekly schedule applies to all dates.
          </div>
        ) : (
          <div className="space-y-2">
            {overrides.map((ov) => {
              const err = errorsByDate[ov.exception_date]
              return (
                <div
                  key={ov.exception_date}
                  className="p-3.5 rounded-2xl border border-[#E5E7EB] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#111827]">
                        {formatDateLabel(ov.exception_date)}
                      </span>
                      {ov.is_available ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
                          Custom hours
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                          Unavailable all day
                        </span>
                      )}
                    </div>
                    {ov.is_available && ov.custom_slots.length > 0 && (
                      <p className="text-xs text-[#4B5563]">
                        {ov.custom_slots
                          .map((s) => `${s.start_time}–${s.end_time}`)
                          .join(', ')}
                      </p>
                    )}
                    {err && (
                      <p className="text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {err}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditOverride(ov)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#374151] bg-[#F9FAFB] hover:bg-[#F3F4F6] border border-[#E5E7EB] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveOverride(ov.exception_date)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-red-600 bg-red-50/60 hover:bg-red-50 border border-red-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Card>
  )
}
