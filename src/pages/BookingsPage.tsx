import { useEffect, useState } from 'react'
import { X, Globe, Mail, AlertCircle } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

interface BookingRow {
  id: string
  guest_name: string
  guest_email: string
  guest_website: string | null
  guest_social: string | null
  topic: string
  intro: string
  start_time_utc: string
  guest_timezone: string
  status: 'confirmed' | 'pending' | 'cancelled'
}

type FilterTab = 'all' | 'confirmed' | 'pending' | 'cancelled'

export function BookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<BookingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<FilterTab>('all')
  const [selected, setSelected] = useState<BookingRow | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function loadBookings() {
      if (!user) return
      setLoading(true)
      setError(null)

      const { data: podcast } = await supabase
        .from('podcasts')
        .select('id')
        .eq('host_id', user.id)
        .limit(1)
        .maybeSingle()

      if (!active) return
      if (!podcast?.id) {
        setBookings([])
        setLoading(false)
        return
      }

      const { data, error: bkErr } = await supabase
        .from('bookings')
        .select(
          'id, guest_name, guest_email, guest_website, guest_social, topic, intro, start_time_utc, guest_timezone, status'
        )
        .eq('podcast_id', podcast.id)
        .order('start_time_utc', { ascending: false })

      if (!active) return
      if (bkErr) {
        setError('Unable to load bookings.')
      } else {
        setBookings((data as BookingRow[]) || [])
      }
      setLoading(false)
    }

    loadBookings()
    return () => {
      active = false
    }
  }, [user])

  const updateStatus = async (id: string, nextStatus: 'confirmed' | 'cancelled') => {
    const current = bookings.find((b) => b.id === id)
    if (!current || current.status === 'cancelled') return
    if (nextStatus === 'confirmed' && current.status !== 'pending') return

    setUpdatingId(id)
    setError(null)

    const { error: updErr } = await supabase
      .from('bookings')
      .update({ status: nextStatus })
      .eq('id', id)

    setUpdatingId(null)

    if (updErr) {
      setError(updErr.message || 'Unable to update booking status.')
      return
    }

    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)))
    if (selected?.id === id) {
      setSelected((prev) => (prev ? { ...prev, status: nextStatus } : null))
    }

    supabase.functions
      .invoke('send-transactional-email', {
        body: { type: 'booking_status_updated', booking_id: id },
      })
      .catch(() => {})
  }

  const filtered = bookings.filter((b) => (tab === 'all' ? true : b.status === tab))

  const counts = {
    all: bookings.length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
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
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
            Bookings
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">
            Review invitee details, confirm pending requests, or cancel scheduled sessions.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-[#E2EFE6] pb-3">
          {(['all', 'confirmed', 'pending', 'cancelled'] as FilterTab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                tab === t
                  ? 'bg-[#15803D] text-white'
                  : 'bg-white text-[#4B5563] border border-[#E2EFE6] hover:bg-[#EBF9EE]'
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)} ({counts[t]})
            </button>
          ))}
        </div>

        <Card className="overflow-hidden">
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-7 h-7 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2EFE6] bg-[#F6FBF7] text-xs font-semibold text-[#4B5563]">
                    <th className="py-3.5 px-5">Guest</th>
                    <th className="py-3.5 px-5">Topic</th>
                    <th className="py-3.5 px-5">Date & Time</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2EFE6] text-sm">
                  {filtered.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F6FBF7]/60">
                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#111827]">{b.guest_name}</p>
                        <p className="text-xs text-[#4B5563]">{b.guest_email}</p>
                      </td>
                      <td className="py-4 px-5 text-[#111827]">{b.topic}</td>
                      <td className="py-4 px-5 text-[#4B5563]">
                        {formatDateTime(b.start_time_utc)}
                      </td>
                      <td className="py-4 px-5">
                        <Badge variant={b.status}>
                          {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-4 px-5 text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => setSelected(b)}>
                          View
                        </Button>
                        {b.status === 'pending' && (
                          <Button
                            size="sm"
                            disabled={updatingId === b.id}
                            onClick={() => updateStatus(b.id, 'confirmed')}
                          >
                            Approve
                          </Button>
                        )}
                        {b.status !== 'cancelled' && (
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={updatingId === b.id}
                            onClick={() => updateStatus(b.id, 'cancelled')}
                          >
                            Cancel
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-sm text-[#4B5563]">
                        No bookings in this category.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-xs">
          <Card className="w-full max-w-md p-6 relative">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#4B5563] hover:bg-[#EBF9EE]"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <Badge variant={selected.status} className="mb-3">
              {selected.status.charAt(0).toUpperCase() + selected.status.slice(1)}
            </Badge>
            <h2 className="font-display text-xl font-bold text-[#111827]">
              {selected.guest_name}
            </h2>
            <p className="text-sm text-[#15803D] font-medium mt-0.5">{selected.topic}</p>

            <div className="mt-4 space-y-2.5 text-sm text-[#4B5563] bg-[#F6FBF7] p-4 rounded-xl border border-[#E2EFE6]">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#15803D]" /> {selected.guest_email}
              </p>
              {selected.guest_website && (
                <p className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#15803D]" /> {selected.guest_website}
                </p>
              )}
              <p>
                <span className="font-semibold text-[#111827]">When:</span>{' '}
                {formatDateTime(selected.start_time_utc)} ({selected.guest_timezone})
              </p>
              {selected.intro && (
                <p className="pt-2 border-t border-[#E2EFE6] text-[#111827]">{selected.intro}</p>
              )}
            </div>

            <div className="mt-5 flex gap-2.5">
              {selected.status === 'pending' && (
                <Button
                  className="flex-1"
                  disabled={updatingId === selected.id}
                  onClick={() => updateStatus(selected.id, 'confirmed')}
                >
                  Approve Booking
                </Button>
              )}
              {selected.status !== 'cancelled' && (
                <Button
                  variant="danger"
                  className="flex-1"
                  disabled={updatingId === selected.id}
                  onClick={() => updateStatus(selected.id, 'cancelled')}
                >
                  Cancel Booking
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}
    </DashboardLayout>
  )
}
