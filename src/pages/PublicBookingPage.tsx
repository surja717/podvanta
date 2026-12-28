import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  Globe,
  Clock,
  ChevronLeft,
  ChevronRight,
  Info,
  AlertCircle,
} from 'lucide-react'
import { PandaMascot } from '../components/PandaMascot'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'

interface PublicPodcast {
  id: string
  host_id: string
  slug: string
  name: string
  description: string
  website: string | null
  social_links: Record<string, string> | null
  booking_instructions: string
  duration_minutes: number
}

interface PublicHostProfile {
  full_name: string | null
  avatar_url: string | null
}

interface AvailableSlot {
  start_time_utc: string
  end_time_utc: string
}

const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'UTC',
]

function toYYYYMMDD(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function PublicBookingPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const browserTz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    } catch {
      return 'UTC'
    }
  }, [])

  const timezoneOptions = useMemo(() => {
    return COMMON_TIMEZONES.includes(browserTz)
      ? COMMON_TIMEZONES
      : [browserTz, ...COMMON_TIMEZONES]
  }, [browserTz])

  const today = useMemo(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
  }, [])

  const [podcast, setPodcast] = useState<PublicPodcast | null>(null)
  const [hostProfile, setHostProfile] = useState<PublicHostProfile | null>(null)
  const [podcastLoading, setPodcastLoading] = useState(true)
  const [podcastError, setPodcastError] = useState<string | null>(null)

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedDate, setSelectedDate] = useState<Date>(today)
  const [timezone, setTimezone] = useState<string>(browserTz)

  const [slots, setSlots] = useState<AvailableSlot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsError, setSlotsError] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null)

  // Fetch published podcast by slug
  useEffect(() => {
    let active = true
    async function loadPodcast() {
      if (!slug) {
        setPodcastError('Podcast not found.')
        setPodcastLoading(false)
        return
      }
      setPodcastLoading(true)
      setPodcastError(null)

      const { data, error } = await supabase
        .from('podcasts')
        .select('id, host_id, slug, name, description, website, social_links, booking_instructions, duration_minutes')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle()

      if (!active) return
      if (error) {
        setPodcastError('Unable to load podcast details. Please try again later.')
        setPodcast(null)
      } else if (!data) {
        setPodcastError('This podcast booking page does not exist or is not published.')
        setPodcast(null)
      } else {
        setPodcast(data as PublicPodcast)
        const { data: hostData } = await supabase.rpc('get_public_host_profile', {
          p_slug: slug,
        })
        if (active && Array.isArray(hostData) && hostData[0]) {
          setHostProfile(hostData[0] as PublicHostProfile)
        }
      }
      setPodcastLoading(false)
    }

    loadPodcast()
    return () => {
      active = false
    }
  }, [slug])

  // Fetch available slots whenever podcast or selectedDate changes
  useEffect(() => {
    let active = true
    async function loadSlots() {
      if (!podcast) return
      setSlotsLoading(true)
      setSlotsError(null)
      setSelectedSlot(null)

      const dateStr = toYYYYMMDD(selectedDate)
      const { data, error } = await supabase.rpc('get_available_slots', {
        p_slug: podcast.slug,
        p_date: dateStr,
      })

      if (!active) return
      if (error) {
        setSlotsError('Could not load available time slots.')
        setSlots([])
      } else {
        setSlots((data as AvailableSlot[]) || [])
      }
      setSlotsLoading(false)
    }

    loadSlots()
    return () => {
      active = false
    }
  }, [podcast, selectedDate])

  const formatSlotTime = (isoUtc: string) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        timeZone: timezone,
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(isoUtc))
    } catch {
      return isoUtc
    }
  }

  const formatSelectedDateLabel = (date: Date) => {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date)
  }

  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(viewYear, viewMonth, 1))

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const handleContinue = () => {
    if (!podcast || !selectedSlot) return
    const params = new URLSearchParams({
      start: selectedSlot.start_time_utc,
      tz: timezone,
    })
    navigate(`/book/${podcast.slug}/form?${params.toString()}`)
  }

  if (podcastLoading) {
    return (
      <div className="min-h-screen bg-[#F6FBF7] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-[#4B5563]">Loading booking page...</p>
        </div>
      </div>
    )
  }

  if (podcastError || !podcast) {
    return (
      <div className="min-h-screen bg-[#F6FBF7] flex flex-col items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-4">
          <PandaMascot variant="logo" className="w-14 h-14 mx-auto" />
          <h1 className="font-display text-xl font-bold text-[#111827]">Booking Page Unavailable</h1>
          <p className="text-sm text-[#4B5563]">{podcastError || 'Podcast not found.'}</p>
          <Link to="/" className="inline-block">
            <Button variant="outline">Back to Podvanta</Button>
          </Link>
        </Card>
      </div>
    )
  }

  const socialEntries = podcast.social_links
    ? Object.entries(podcast.social_links).filter(([, v]) => Boolean(v))
    : []

  return (
    <div className="min-h-screen bg-[#F6FBF7]">
      <header className="bg-white/85 backdrop-blur-md border-b border-[#E2EFE6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <PandaMascot variant="logo" className="w-8 h-8" />
            <span className="font-display font-extrabold text-lg text-[#111827]">Podvanta</span>
          </Link>
          <Button size="sm" disabled={!selectedSlot} onClick={handleContinue}>
            Book a Slot
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Podcast Header Card */}
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {hostProfile?.avatar_url ? (
              <img
                src={hostProfile.avatar_url}
                alt={hostProfile.full_name || podcast.name}
                className="w-24 h-24 rounded-full object-cover border border-[#BBF7D0] shrink-0"
              />
            ) : (
              <PandaMascot variant="avatar" className="w-24 h-24 shrink-0" />
            )}
            <div className="flex-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
                  {podcast.name}
                </h1>
                <CheckCircle2 className="w-5 h-5 text-[#22C55E]" />
              </div>
              {hostProfile?.full_name && (
                <p className="text-xs font-semibold text-[#15803D] mt-0.5">
                  Hosted by {hostProfile.full_name}
                </p>
              )}
              {podcast.description && (
                <p className="text-sm sm:text-base text-[#4B5563] mt-1.5">{podcast.description}</p>
              )}

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-4 text-xs font-medium text-[#15803D]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#15803D]">
                  <Clock className="w-3.5 h-3.5" />
                  {podcast.duration_minutes} min session
                </span>
                {podcast.website && (
                  <a
                    href={podcast.website}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 rounded-full bg-[#EBF9EE] hover:bg-[#DCFCE7]"
                  >
                    Website ↗
                  </a>
                )}
                {socialEntries.map(([platform, handle]) => (
                  <span key={platform} className="px-3 py-1 rounded-full bg-[#EBF9EE]">
                    {platform}: {handle}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Calendar + Slots */}
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111827]">Book a Session</h2>
              <p className="text-sm text-[#4B5563]">Pick a date and time that works for you.</p>
            </div>

            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#15803D]" />
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                aria-label="Select timezone"
                className="text-sm font-medium bg-[#F6FBF7] border border-[#E2EFE6] rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-start">
            {/* Calendar */}
            <div className="md:col-span-7 bg-[#F6FBF7] rounded-2xl p-4 sm:p-5 border border-[#E2EFE6]">
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="p-1.5 rounded-lg hover:bg-white text-[#4B5563] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-display font-bold text-sm text-[#111827]">{monthLabel}</span>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="p-1.5 rounded-lg hover:bg-white text-[#4B5563] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#4B5563] mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-sm">
                {Array.from({ length: firstWeekday }, (_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                  const cellDate = new Date(viewYear, viewMonth, day)
                  const isPast = cellDate < today
                  const isSelected = toYYYYMMDD(cellDate) === toYYYYMMDD(selectedDate)
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={isPast}
                      onClick={() => setSelectedDate(cellDate)}
                      className={`h-9 rounded-xl font-medium transition-colors ${
                        isSelected
                          ? 'bg-[#15803D] text-white font-bold shadow-xs'
                          : !isPast
                            ? 'bg-white text-[#111827] hover:bg-[#DCFCE7] hover:text-[#15803D] border border-[#E2EFE6] cursor-pointer'
                            : 'text-gray-300 cursor-not-allowed'
                      }`}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Time Slots */}
            <div className="md:col-span-5 space-y-3">
              <p className="text-sm font-semibold text-[#111827]">
                Available times for {formatSelectedDateLabel(selectedDate)}
              </p>

              {slotsLoading ? (
                <div className="py-8 flex items-center justify-center gap-2 text-sm text-[#4B5563]">
                  <div className="w-4 h-4 rounded-full border-2 border-[#22C55E] border-t-transparent animate-spin" />
                  Loading slots...
                </div>
              ) : slotsError ? (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {slotsError}
                </div>
              ) : slots.length === 0 ? (
                <div className="p-5 rounded-xl bg-[#F6FBF7] border border-[#E2EFE6] text-center text-sm text-[#4B5563]">
                  No available slots on this date. Try selecting another day.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {slots.map((slot) => {
                    const active = selectedSlot?.start_time_utc === slot.start_time_utc
                    return (
                      <button
                        key={slot.start_time_utc}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`w-full py-3 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#15803D] text-white border-[#15803D] shadow-sm'
                            : 'bg-white text-[#111827] border-[#E2EFE6] hover:border-[#22C55E] hover:bg-[#EBF9EE]'
                        }`}
                      >
                        {formatSlotTime(slot.start_time_utc)}
                      </button>
                    )
                  })}
                </div>
              )}

              <Button
                className="w-full mt-4"
                size="lg"
                disabled={!selectedSlot}
                onClick={handleContinue}
              >
                Continue to Guest Form →
              </Button>
            </div>
          </div>

          {podcast.booking_instructions && (
            <div className="mt-6 p-4 rounded-xl bg-[#EBF9EE] border border-[#BBF7D0] flex items-start gap-3">
              <Info className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-[#166534] leading-relaxed">
                <span className="font-semibold">Booking Instructions:</span>{' '}
                {podcast.booking_instructions}
              </p>
            </div>
          )}
        </Card>

        <div className="text-center pt-2 pb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#15803D] transition-colors"
          >
            Powered by <span className="font-bold text-[#15803D]">Podvanta</span> · Create your free booking page →
          </Link>
        </div>
      </main>
    </div>
  )
}
