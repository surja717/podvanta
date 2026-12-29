import { Clock } from 'lucide-react'
import { Card } from '../ui/Card'

interface BookingSettingsSectionProps {
  durationMinutes: number
  noticeHours: number
  bufferMinutes: number
  onChange: (patch: {
    duration_minutes?: number
    notice_hours?: number
    buffer_minutes?: number
  }) => void
}

export function BookingSettingsSection({
  durationMinutes,
  noticeHours,
  bufferMinutes,
  onChange,
}: BookingSettingsSectionProps) {
  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-[#22C55E]" />
        <h2 className="font-display text-lg font-bold text-[#111827]">
          Booking Settings
        </h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">
            Episode / Meeting Duration
          </label>
          <select
            value={String(durationMinutes)}
            onChange={(e) => onChange({ duration_minutes: Number(e.target.value) })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
            <option value="60">60 minutes</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">
            Minimum Notice
          </label>
          <select
            value={String(noticeHours)}
            onChange={(e) => onChange({ notice_hours: Number(e.target.value) })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            <option value="0">No minimum notice</option>
            <option value="2">2 hours</option>
            <option value="12">12 hours</option>
            <option value="24">24 hours</option>
            <option value="48">48 hours</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">
            Buffer Time Between Recordings
          </label>
          <select
            value={String(bufferMinutes)}
            onChange={(e) => onChange({ buffer_minutes: Number(e.target.value) })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            <option value="0">No buffer</option>
            <option value="10">10 minutes</option>
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
          </select>
        </div>
      </div>
    </Card>
  )
}
