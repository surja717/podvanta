import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react'
import { PandaMascot } from '../components/PandaMascot'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'

interface PodcastSummary {
  id: string
  slug: string
  name: string
  duration_minutes: number
}

interface CustomQuestion {
  id: string
  question_text: string
  is_required: boolean
  sort_order: number
}

interface CreateBookingResult {
  booking_id: string
  booking_status: 'pending' | 'confirmed'
  start_time_utc: string
  end_time_utc: string
}

export function GuestBookingFormPage() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const startIso = searchParams.get('start') || ''
  const browserTz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    } catch {
      return 'UTC'
    }
  }, [])
  const tz = searchParams.get('tz') || browserTz

  const [podcast, setPodcast] = useState<PodcastSummary | null>(null)
  const [questions, setQuestions] = useState<CustomQuestion[]>([])
  const [loadingPage, setLoadingPage] = useState(true)
  const [pageError, setPageError] = useState<string | null>(null)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [social, setSocial] = useState('')
  const [topic, setTopic] = useState('')
  const [intro, setIntro] = useState('')
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({})

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const parsedStart = useMemo(() => {
    if (!startIso) return null
    const d = new Date(startIso)
    return Number.isNaN(d.getTime()) ? null : d
  }, [startIso])

  useEffect(() => {
    let active = true
    async function loadData() {
      if (!slug || !parsedStart) {
        setPageError('Missing or invalid time slot. Please select a slot first.')
        setLoadingPage(false)
        return
      }

      setLoadingPage(true)
      setPageError(null)

      const { data: podData, error: podError } = await supabase
        .from('podcasts')
        .select('id, slug, name, duration_minutes')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle()

      if (!active) return
      if (podError || !podData) {
        setPageError('This podcast booking page does not exist or is not published.')
        setLoadingPage(false)
        return
      }

      setPodcast(podData as PodcastSummary)

      const { data: qData } = await supabase
        .from('custom_questions')
        .select('id, question_text, is_required, sort_order')
        .eq('podcast_id', podData.id)
        .order('sort_order', { ascending: true })

      if (!active) return
      setQuestions((qData as CustomQuestion[]) || [])
      setLoadingPage(false)
    }

    loadData()
    return () => {
      active = false
    }
  }, [slug, parsedStart])

  const formattedSlot = useMemo(() => {
    if (!parsedStart) return ''
    try {
      return new Intl.DateTimeFormat(undefined, {
        timeZone: tz,
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(parsedStart)
    } catch {
      return parsedStart.toISOString()
    }
  }, [parsedStart, tz])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting || !podcast || !parsedStart) return

    setSubmitError(null)

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()
    const trimmedTopic = topic.trim()
    const trimmedIntro = intro.trim()

    if (!trimmedName || trimmedName.length > 120) {
      setSubmitError('Please enter your full name (1–120 characters).')
      return
    }
    if (!trimmedEmail || trimmedEmail.length > 254) {
      setSubmitError('Please enter a valid email address.')
      return
    }
    if (!trimmedTopic || trimmedTopic.length > 200) {
      setSubmitError('Please enter a topic of discussion (1–200 characters).')
      return
    }
    if (trimmedIntro.length > 2000) {
      setSubmitError('Introduction must be 2000 characters or fewer.')
      return
    }

    for (const q of questions) {
      if (q.is_required && !(customAnswers[q.id] || '').trim()) {
        setSubmitError(`Please answer the required question: "${q.question_text}"`)
        return
      }
    }

    setSubmitting(true)

    const answersPayload: Record<string, string> = {}
    for (const q of questions) {
      const val = (customAnswers[q.id] || '').trim()
      if (val) answersPayload[q.id] = val
    }

    const { data, error } = await supabase.rpc('create_booking', {
      p_slug: podcast.slug,
      p_start_time_utc: parsedStart.toISOString(),
      p_guest_name: trimmedName,
      p_guest_email: trimmedEmail,
      p_topic: trimmedTopic,
      p_intro: trimmedIntro,
      p_guest_website: website.trim() || null,
      p_guest_social: social.trim() || null,
      p_guest_timezone: tz,
      p_custom_answers: answersPayload,
    })

    setSubmitting(false)

    if (error) {
      if (error.code === '23P01' || error.message?.toLowerCase().includes('not available')) {
        setSubmitError(
          'That time slot was just booked or is no longer available. Please return to the booking page and choose another slot.'
        )
      } else {
        setSubmitError(error.message || 'Unable to complete booking. Please try again.')
      }
      return
    }

    const result = Array.isArray(data) ? (data[0] as CreateBookingResult | undefined) : undefined
    if (!result) {
      setSubmitError('Unexpected response from server. Please try again.')
      return
    }

    supabase.functions
      .invoke('send-transactional-email', {
        body: { type: 'booking_created', booking_id: result.booking_id },
      })
      .catch(() => {})

    const params = new URLSearchParams({
      id: result.booking_id,
      status: result.booking_status,
      start: result.start_time_utc,
      end: result.end_time_utc,
      tz,
      name: trimmedName,
      email: trimmedEmail,
      topic: trimmedTopic,
      podcast: podcast.name,
    })
    navigate(`/book/${podcast.slug}/confirmed?${params.toString()}`)
  }

  if (loadingPage) {
    return (
      <div className="min-h-screen bg-[#F6FBF7] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-[#4B5563]">Loading booking form...</p>
        </div>
      </div>
    )
  }

  if (pageError || !podcast || !parsedStart) {
    return (
      <div className="min-h-screen bg-[#F6FBF7] flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-4">
          <PandaMascot variant="logo" className="w-14 h-14 mx-auto" />
          <h1 className="font-display text-xl font-bold text-[#111827]">Unable to Load Form</h1>
          <p className="text-sm text-[#4B5563]">{pageError}</p>
          <Link to={slug ? `/book/${slug}` : '/'} className="inline-block">
            <Button variant="outline">Back to Availability</Button>
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F6FBF7]">
      <header className="bg-white/85 backdrop-blur-md border-b border-[#E2EFE6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <PandaMascot variant="logo" className="w-8 h-8" />
            <span className="font-display font-extrabold text-lg text-[#111827]">Podvanta</span>
          </Link>
          <Link
            to={`/book/${podcast.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4" />
            Change Time
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <Card className="lg:col-span-7 p-6 sm:p-8">
            <div className="flex items-center gap-3.5 pb-6 mb-6 border-b border-[#E2EFE6]">
              <PandaMascot variant="avatar" className="w-12 h-12 shrink-0" />
              <div>
                <h1 className="font-display text-lg font-bold text-[#111827]">{podcast.name}</h1>
                <p className="text-xs sm:text-sm text-[#15803D] font-medium">
                  {formattedSlot} ({tz})
                </p>
              </div>
            </div>

            <h2 className="font-display text-xl font-bold text-[#111827] mb-4">Guest Details</h2>

            {submitError && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Website (optional)
                  </label>
                  <input
                    type="url"
                    maxLength={500}
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://yoursite.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Social Profile (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={social}
                    onChange={(e) => setSocial(e.target.value)}
                    placeholder="@johndoe"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1.5">
                  Topic of Discussion <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Bootstrapping a SaaS to $10k MRR"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1.5">
                  Short Introduction <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={2000}
                  value={intro}
                  onChange={(e) => setIntro(e.target.value)}
                  placeholder="Tell us a bit about yourself and your work..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              {questions.map((q) => (
                <div key={q.id}>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    {q.question_text} {q.is_required && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    required={q.is_required}
                    value={customAnswers[q.id] || ''}
                    onChange={(e) =>
                      setCustomAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Your answer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
              ))}

              <Button type="submit" size="lg" className="w-full mt-2" disabled={submitting}>
                {submitting ? 'Submitting Booking...' : 'Confirm Booking'}
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-5 p-6 sm:p-8 bg-[#EBF9EE]/60 flex flex-col items-center text-center">
            <div className="w-full text-left space-y-3 mb-6">
              <h3 className="font-display text-lg font-bold text-[#111827]">What to expect?</h3>
              <ul className="space-y-2.5 text-sm text-[#4B5563]">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                  A confirmation update from the host
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                  Your selected time saved in your timezone
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                  A friendly reminder before recording
                </li>
              </ul>
            </div>

            <PandaMascot variant="sign" className="w-48 h-44" />
          </Card>
        </div>
      </main>
    </div>
  )
}
