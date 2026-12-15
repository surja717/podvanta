import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Clock, AlertCircle, Plus, Trash2 } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

interface TimeInterval {
  start_time: string
  end_time: string
}

const WEEKDAYS = [
  { label: 'Sunday', short: 'Sun', value: 0 },
  { label: 'Monday', short: 'Mon', value: 1 },
  { label: 'Tuesday', short: 'Tue', value: 2 },
  { label: 'Wednesday', short: 'Wed', value: 3 },
  { label: 'Thursday', short: 'Thu', value: 4 },
  { label: 'Friday', short: 'Fri', value: 5 },
  { label: 'Saturday', short: 'Sat', value: 6 },
]

function emptySchedule(): Record<number, TimeInterval[]> {
  return { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
}

export function AvailabilityPage() {
  const { user } = useAuth()
  const [podcastId, setPodcastId] = useState<string | null>(null)
  const [intervalsByDay, setIntervalsByDay] = useState<Record<number, TimeInterval[]>>(emptySchedule)
  const [duration, setDuration] = useState('45')
  const [notice, setNotice] = useState('24')
  const [buffer, setBuffer] = useState('15')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function loadAvailability() {
      if (!user) return
      setLoading(true)
      setError(null)

      const { data: podcast, error: podErr } = await supabase
        .from('podcasts')
        .select('id, duration_minutes, notice_hours, buffer_minutes')
        .eq('host_id', user.id)
        .limit(1)
        .maybeSingle()

      if (!active) return
      if (podErr) {
        setError('Unable to load availability settings.')
        setLoading(false)
        return
      }

      if (!podcast) {
        setPodcastId(null)
        setLoading(false)
        return
      }

      setPodcastId(podcast.id)
      setDuration(String(podcast.duration_minutes))
      setNotice(String(podcast.notice_hours))
      setBuffer(String(podcast.buffer_minutes))

      const { data: rules, error: rulesErr } = await supabase
        .from('availability_rules')
        .select('weekday, start_time, end_time, is_active')
        .eq('podcast_id', podcast.id)
        .eq('is_active', true)
        .order('start_time', { ascending: true })

      if (!active) return
      if (rulesErr) {
        setError('Unable to load availability rules.')
      } else {
        const next = emptySchedule()
        for (const r of rules || []) {
          next[r.weekday] = [
            ...(next[r.weekday] || []),
            {
              start_time: String(r.start_time).slice(0, 5),
              end_time: String(r.end_time).slice(0, 5),
            },
          ]
        }
        setIntervalsByDay(next)
      }

      setLoading(false)
    }

    loadAvailability()
    return () => {
      active = false
    }
  }, [user])

  const handleAddInterval = (day: number) => {
    setError(null)
    setIntervalsByDay((prev) => ({
      ...prev,
      [day]: [...(prev[day] || []), { start_time: '09:00', end_time: '12:00' }],
    }))
  }

  const handleRemoveInterval = (day: number, index: number) => {
    setError(null)
    setIntervalsByDay((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index),
    }))
  }

  const handleUpdateInterval = (
    day: number,
    index: number,
    field: 'start_time' | 'end_time',
    value: string
  ) => {
    setError(null)
    setIntervalsByDay((prev) => ({
      ...prev,
      [day]: prev[day].map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }))
  }

  const validateIntervals = (): string | null => {
    for (const day of WEEKDAYS) {
      const list = intervalsByDay[day.value] || []
      for (const item of list) {
        if (!item.start_time || !item.end_time) {
          return `${day.label}: Start and end times are required.`
        }
        if (item.end_time <= item.start_time) {
          return `${day.label}: End time (${item.end_time}) must be later than start time (${item.start_time}).`
        }
      }

      const sorted = [...list].sort((a, b) => a.start_time.localeCompare(b.start_time))
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].start_time === sorted[i - 1].start_time && sorted[i].end_time === sorted[i - 1].end_time) {
          return `${day.label}: Duplicate interval ${sorted[i].start_time}–${sorted[i].end_time}.`
        }
        if (sorted[i].start_time < sorted[i - 1].end_time) {
          return `${day.label}: Intervals ${sorted[i - 1].start_time}–${sorted[i - 1].end_time} and ${sorted[i].start_time}–${sorted[i].end_time} overlap.`
        }
      }
    }
    return null
  }

  const handleSave = async () => {
    if (!podcastId || saving) return
    setError(null)

    const validationError = validateIntervals()
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)

    const rulesPayload = WEEKDAYS.flatMap((day) =>
      (intervalsByDay[day.value] || []).map((interval) => ({
        weekday: day.value,
        start_time: interval.start_time,
        end_time: interval.end_time,
      }))
    )

    const { error: rpcErr } = await supabase.rpc('save_podcast_availability', {
      p_podcast_id: podcastId,
      p_duration_minutes: Number(duration),
      p_notice_hours: Number(notice),
      p_buffer_minutes: Number(buffer),
      p_rules: rulesPayload,
    })

    setSaving(false)

    if (rpcErr) {
      setError(rpcErr.message || 'Unable to save availability.')
      return
    }

    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Set Your Availability
            </h1>
            <p className="text-sm text-[#4B5563] mt-1">
              Add one or more recording intervals for each weekday.
            </p>
          </div>
          {podcastId && (
            <Button onClick={handleSave} disabled={saving}>
              {saved ? <Check className="w-4 h-4" /> : null}
              {saving ? 'Saving...' : saved ? 'Changes Saved!' : 'Save Changes'}
            </Button>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-7 h-7 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
          </div>
        ) : !podcastId ? (
          <Card className="p-8 text-center space-y-4">
            <p className="text-sm text-[#4B5563]">
              Create your podcast profile first before configuring availability.
            </p>
            <Link to="/dashboard/profile" className="inline-block">
              <Button>Go to Podcast Profile</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <Card className="lg:col-span-7 p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Weekly Availability Intervals
                </h2>
                <p className="text-xs text-[#4B5563] mt-1">
                  Configure multiple time windows per day (e.g. 09:00–12:00 and 15:00–17:00).
                </p>
              </div>

              <div className="divide-y divide-[#E2EFE6]">
                {WEEKDAYS.map((day) => {
                  const list = intervalsByDay[day.value] || []
                  return (
                    <div key={day.value} className="py-4 first:pt-2 last:pb-0 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#111827]">{day.label}</span>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleAddInterval(day.value)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Interval
                        </Button>
                      </div>

                      {list.length === 0 ? (
                        <p className="text-xs text-[#4B5563]">Unavailable</p>
                      ) : (
                        <div className="space-y-2">
                          {list.map((interval, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input
                                type="time"
                                value={interval.start_time}
                                onChange={(e) =>
                                  handleUpdateInterval(day.value, idx, 'start_time', e.target.value)
                                }
                                className="px-3 py-1.5 rounded-xl border border-[#E2EFE6] text-sm bg-white"
                              />
                              <span className="text-xs text-[#4B5563]">to</span>
                              <input
                                type="time"
                                value={interval.end_time}
                                onChange={(e) =>
                                  handleUpdateInterval(day.value, idx, 'end_time', e.target.value)
                                }
                                className="px-3 py-1.5 rounded-xl border border-[#E2EFE6] text-sm bg-white"
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveInterval(day.value, idx)}
                                aria-label={`Remove ${day.label} interval`}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </Card>

            <Card className="lg:col-span-5 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#15803D]" />
                <h2 className="font-display text-lg font-bold text-[#111827]">Booking Rules</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                    Meeting Duration
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2EFE6] text-sm bg-white"
                  >
                    <option value="30">30 mins</option>
                    <option value="45">45 mins</option>
                    <option value="60">60 mins</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                    Booking Notice
                  </label>
                  <select
                    value={notice}
                    onChange={(e) => setNotice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2EFE6] text-sm bg-white"
                  >
                    <option value="12">12 hours</option>
                    <option value="24">24 hours</option>
                    <option value="48">48 hours</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                    Buffer Time
                  </label>
                  <select
                    value={buffer}
                    onChange={(e) => setBuffer(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2EFE6] text-sm bg-white"
                  >
                    <option value="0">No buffer</option>
                    <option value="15">15 mins</option>
                    <option value="30">30 mins</option>
                  </select>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
