import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Calendar, Clock, Globe } from 'lucide-react'
import { PandaMascot } from '../components/PandaMascot'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'

export function BookingConfirmationPage() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()

  const status = (searchParams.get('status') || 'pending') as 'pending' | 'confirmed'
  const startIso = searchParams.get('start') || ''
  const tz = searchParams.get('tz') || 'UTC'
  const name = searchParams.get('name') || 'Guest'
  const email = searchParams.get('email') || ''
  const topic = searchParams.get('topic') || 'Podcast Episode'
  const podcastName = searchParams.get('podcast') || 'Podcast'

  const { dateLabel, timeLabel } = useMemo(() => {
    if (!startIso) return { dateLabel: '—', timeLabel: '—' }
    const d = new Date(startIso)
    if (Number.isNaN(d.getTime())) return { dateLabel: startIso, timeLabel: '—' }
    try {
      return {
        dateLabel: new Intl.DateTimeFormat(undefined, {
          timeZone: tz,
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).format(d),
        timeLabel: new Intl.DateTimeFormat(undefined, {
          timeZone: tz,
          hour: 'numeric',
          minute: '2-digit',
        }).format(d),
      }
    } catch {
      return { dateLabel: d.toDateString(), timeLabel: d.toTimeString() }
    }
  }, [startIso, tz])

  const isConfirmed = status === 'confirmed'

  return (
    <div className="min-h-screen bg-[#F6FBF7] flex flex-col justify-center items-center p-4">
      <Card className="w-full max-w-lg p-6 sm:p-10 text-center">
        <div className="flex justify-center mb-3">
          <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
        </div>

        <Badge variant={isConfirmed ? 'confirmed' : 'pending'} className="mb-2">
          {isConfirmed ? 'Confirmed' : 'Pending Host Approval'}
        </Badge>

        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
          {isConfirmed ? 'Booking Confirmed!' : 'Booking Request Received!'}
        </h1>
        <p className="text-sm text-[#4B5563] mt-2">
          {isConfirmed
            ? `You’re all set, ${name}.`
            : `Thank you, ${name}. Your request has been submitted and is awaiting host approval.`}
          {email ? ` (${email})` : ''}
        </p>

        <div className="flex justify-center my-4">
          <PandaMascot variant="celebrate" className="w-36 h-32" />
        </div>

        <div className="bg-[#F6FBF7] border border-[#E2EFE6] rounded-2xl p-4 text-left space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#4B5563]">Podcast</span>
            <span className="font-semibold text-[#111827] text-right">{podcastName}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#4B5563]">Topic</span>
            <span className="font-semibold text-[#111827] text-right">{topic}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#4B5563] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#15803D]" /> Date
            </span>
            <span className="font-semibold text-[#111827]">{dateLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#4B5563] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#15803D]" /> Time
            </span>
            <span className="font-semibold text-[#111827]">{timeLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#4B5563] flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#15803D]" /> Timezone
            </span>
            <span className="font-semibold text-[#111827]">{tz}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link to={slug ? `/book/${slug}` : '/'} className="flex-1">
            <Button variant="outline" className="w-full">
              Return to Booking Page
            </Button>
          </Link>
          <Link to="/" className="flex-1">
            <Button className="w-full">Back to Podvanta</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
