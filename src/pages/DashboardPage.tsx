import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CheckCircle2, Clock, Copy, Check, ExternalLink, AlertCircle } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PandaMascot } from '../components/PandaMascot'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

interface BookingRow {
  id: string
  guest_name: string
  guest_email: string
  topic: string
  start_time_utc: string
  guest_timezone: string
  status: 'confirmed' | 'pending' | 'cancelled'
}

export function DashboardPage() {
  const { user } = useAuth()
  const [hostName, setHostName] = useState('')
  const [podcastSlug, setPodcastSlug] = useState<string | null>(null)
  const [bookings, setBookings] = useState<BookingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    async function loadDashboard() {
      if (!user) return
      setLoading(true)
      setError(null)

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle()

      const { data: podcast, error: podErr } = await supabase
        .from('podcasts')
        .select('id, slug')
        .eq('host_id', user.id)
        .limit(1)
        .maybeSingle()

      if (!active) return
      if (podErr) {
        setError('Unable to load your podcast dashboard.')
        setLoading(false)
        return
      }

      setHostName(profile?.full_name || user.email?.split('@')[0] || 'Host')
      setPodcastSlug(podcast?.slug ?? null)

      if (podcast?.id) {
        const { data: bkData, error: bkErr } = await supabase
          .from('bookings')
          .select('id, guest_name, guest_email, topic, start_time_utc, guest_timezone, status')
          .eq('podcast_id', podcast.id)
          .order('start_time_utc', { ascending: true })

        if (!active) return
        if (bkErr) {
          setError('Unable to load bookings.')
        } else {
          setBookings((bkData as BookingRow[]) || [])
        }
      }

      setLoading(false)
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [user])

  const total = bookings.length
  const confirmed = bookings.filter((b) => b.status === 'confirmed').length
  const pending = bookings.filter((b) => b.status === 'pending').length
  const nowIso = new Date().toISOString()
  const upcoming = bookings.find((b) => b.status === 'confirmed' && b.start_time_utc >= nowIso)
  const recent = [...bookings].reverse().slice(0, 4)

  const publicUrl = podcastSlug ? `${window.location.origin}/book/${podcastSlug}` : ''

  const handleCopy = () => {
    if (!publicUrl) return
    navigator.clipboard?.writeText(publicUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatDateTime = (iso: string) => {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso))
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Welcome back{hostName ? `, ${hostName}` : ''}! 👋
            </h1>
            <p className="text-sm text-[#4B5563] mt-1">Here’s your booking workspace at a glance.</p>
          </div>

          {podcastSlug ? (
            <div className="flex items-center gap-2.5">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                {copied ? <Check className="w-4 h-4 text-[#15803D]" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Link' : 'Copy Booking Link'}
              </Button>
              <Link to={`/book/${podcastSlug}`}>
                <Button size="sm">
                  <ExternalLink className="w-4 h-4" />
                  Open Page
                </Button>
              </Link>
            </div>
          ) : (
            <Link to="/dashboard/profile">
              <Button size="sm">Create Your Booking Page</Button>
            </Link>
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
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#111827]">{total}</p>
                  <p className="text-xs font-medium text-[#4B5563]">Total Bookings</p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#111827]">{confirmed}</p>
                  <p className="text-xs font-medium text-[#4B5563]">Confirmed</p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#111827]">{pending}</p>
                  <p className="text-xs font-medium text-[#4B5563]">Pending</p>
                </div>
              </Card>
            </div>

            {upcoming && (
              <Card className="p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold text-[#111827]">Upcoming Booking</h2>
                  <Link
                    to="/dashboard/bookings"
                    className="text-sm font-semibold text-[#15803D] hover:underline"
                  >
                    View All →
                  </Link>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F6FBF7] border border-[#E2EFE6]">
                  <div className="flex items-center gap-4">
                    <PandaMascot variant="avatar" className="w-12 h-12 shrink-0" />
                    <div>
                      <p className="font-display font-bold text-[#111827]">{upcoming.guest_name}</p>
                      <p className="text-xs text-[#4B5563] mt-0.5">
                        {formatDateTime(upcoming.start_time_utc)}
                      </p>
                      <p className="text-xs font-medium text-[#15803D] mt-1">“{upcoming.topic}”</p>
                    </div>
                  </div>
                  <Link to="/dashboard/bookings">
                    <Button size="sm">View Details</Button>
                  </Link>
                </div>
              </Card>
            )}

            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-[#111827]">Recent Bookings</h2>
                <Link
                  to="/dashboard/bookings"
                  className="text-sm font-semibold text-[#15803D] hover:underline"
                >
                  Manage All
                </Link>
              </div>
              {recent.length === 0 ? (
                <p className="text-sm text-[#4B5563] py-4 text-center">
                  No bookings yet. Share your public booking page to receive guest requests!
                </p>
              ) : (
                <div className="divide-y divide-[#E2EFE6]">
                  {recent.map((b) => (
                    <div key={b.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-sm text-[#111827]">{b.guest_name}</p>
                        <p className="text-xs text-[#4B5563]">
                          {formatDateTime(b.start_time_utc)} — {b.topic}
                        </p>
                      </div>
                      <Badge variant={b.status}>
                        {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
