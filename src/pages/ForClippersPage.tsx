import { useState } from 'react'
import { CheckCircle2, AlertCircle, DollarSign } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'
import { isValidEmail, isValidHttpUrl, usePageSeo } from '../lib/seo'

const PLATFORM_OPTIONS = ['YouTube Shorts', 'Instagram Reels', 'TikTok']

const earningExamples = [
  { views: '10,000 qualified views', payout: '$10' },
  { views: '50,000 qualified views', payout: '$50' },
  { views: '100,000 qualified views', payout: '$100' },
]

const clipperSteps = [
  { step: '01', title: 'How to join', body: 'Apply below with your editing experience, portfolio, and preferred platforms.' },
  { step: '02', title: 'Campaign assignment', body: 'When a matching campaign opens, accepted clippers receive the episode and brief.' },
  { step: '03', title: 'Clip submission', body: 'Edit engaging vertical clips and submit them following the campaign rules.' },
  { step: '04', title: 'Quality review', body: 'Podvanta checks clips for quality, accuracy, and compliance before approval.' },
  { step: '05', title: 'Qualified view tracking', body: 'Approved clips are tracked so authentic, qualified views are verified fairly.' },
  { step: '06', title: 'Campaign-end payout', body: 'Earnings are finalized and paid after campaign completion and view verification.' },
]

export function ForClippersPage() {
  usePageSeo({
    title: 'For Clippers — Podvanta Clipping Campaign Agency',
    description:
      'Turn your editing skills into earnings. Apply to join Podvanta’s clipping network and earn $1 per 1,000 qualified views on YouTube Shorts, Instagram Reels, and TikTok.',
    path: '/for-clippers',
  })

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [country, setCountry] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')
  const [editingExperience, setEditingExperience] = useState('6–12 months')
  const [preferredPlatforms, setPreferredPlatforms] = useState<string[]>(['YouTube Shorts', 'TikTok'])
  const [intro, setIntro] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const togglePlatform = (plat: string) => {
    setPreferredPlatforms((prev) =>
      prev.includes(plat) ? prev.filter((p) => p !== plat) : [...prev, plat]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError(null)

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (country.trim().length < 2) {
      setError('Please enter your country.')
      return
    }
    if (!isValidHttpUrl(portfolioUrl)) {
      setError('Please enter a valid social profile or portfolio URL starting with https:// or http://.')
      return
    }
    if (preferredPlatforms.length === 0) {
      setError('Please select at least one preferred platform.')
      return
    }
    if (intro.trim().length < 10) {
      setError('Please write a short introduction (at least 10 characters).')
      return
    }

    setSubmitting(true)
    const { error: dbErr } = await supabase.from('clipper_applications').insert({
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      country: country.trim(),
      portfolio_url: portfolioUrl.trim(),
      editing_experience: editingExperience,
      preferred_platforms: preferredPlatforms,
      intro: intro.trim(),
      status: 'new',
    })
    setSubmitting(false)

    if (dbErr) {
      setError(
        'We could not submit your application right now. Please try again or email surjasarkar304@gmail.com.'
      )
      return
    }

    setSubmitted(true)
    setFullName('')
    setEmail('')
    setCountry('')
    setPortfolioUrl('')
    setIntro('')
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-[#111827]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-[#E5EDE7] py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full">
                For Clippers
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.08]">
                Turn Your Editing Skills Into Earnings.
              </h1>
              <p className="text-base text-[#4B5563] leading-relaxed">
                Create short-form clips from real podcast episodes for YouTube Shorts, Instagram
                Reels, and TikTok. Earn based on verified, qualified views generated by your
                approved clips.
              </p>

              {/* CPM & Examples */}
              <div className="rounded-2xl bg-[#F7FAF8] border border-[#DCE8DF] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                    Proposed Clipper CPM
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full">
                    <DollarSign className="w-3.5 h-3.5" />
                    $1 / 1,000 qualified views
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="text-xs font-semibold text-[#4B5563]">Example calculations:</p>
                  {earningExamples.map((ex) => (
                    <div
                      key={ex.views}
                      className="flex items-center justify-between py-2 px-3 rounded-xl bg-white border border-[#E5EDE7]"
                    >
                      <span className="text-[#374151]">{ex.views}</span>
                      <span className="font-display font-bold text-[#15803D]">{ex.payout}</span>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-[#6B7280] leading-relaxed">
                  Example calculations illustrate the $1 CPM rate only. Applying does not guarantee
                  campaign acceptance, view counts, or earnings.
                </p>
              </div>
            </div>

            {/* Application Form */}
            <div
              id="apply-form"
              className="lg:col-span-7 bg-[#F7FAF8] rounded-3xl border border-[#DCE8DF] p-6 sm:p-8 shadow-sm"
            >
              <h2 className="font-display text-2xl font-bold text-[#111827] mb-1">
                Clipper Application
              </h2>
              <p className="text-sm text-[#4B5563] mb-6">
                Applying does not guarantee campaign acceptance or earnings. Our team reviews every
                application manually.
              </p>

              {submitted ? (
                <div className="rounded-2xl bg-white border border-[#BBF7D0] p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#111827]">
                    Application Received
                  </h3>
                  <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed">
                    Thank you for applying to the Podvanta clipper network. We will review your
                    profile and contact you if there is a fit for an upcoming campaign.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full mt-2"
                    onClick={() => setSubmitted(false)}
                  >
                    Submit another application
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="clip-name" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Full name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="clip-name"
                        type="text"
                        required
                        maxLength={120}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      />
                    </div>
                    <div>
                      <label htmlFor="clip-email" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="clip-email"
                        type="email"
                        required
                        maxLength={254}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="clip-country" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Country <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="clip-country"
                        type="text"
                        required
                        maxLength={100}
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="e.g., India, United States"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      />
                    </div>
                    <div>
                      <label htmlFor="clip-exp" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Editing experience <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="clip-exp"
                        value={editingExperience}
                        onChange={(e) => setEditingExperience(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      >
                        <option value="Less than 6 months">Less than 6 months</option>
                        <option value="6–12 months">6–12 months</option>
                        <option value="1–2 years">1–2 years</option>
                        <option value="2+ years">2+ years</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="clip-portfolio" className="block text-sm font-medium text-[#111827] mb-1.5">
                      Social profile / portfolio URL <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="clip-portfolio"
                      type="url"
                      required
                      maxLength={500}
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://tiktok.com/@yourhandle or Drive/portfolio link"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                    />
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-[#111827] mb-2">
                      Preferred platforms <span className="text-red-500">*</span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {PLATFORM_OPTIONS.map((plat) => {
                        const active = preferredPlatforms.includes(plat)
                        return (
                          <button
                            key={plat}
                            type="button"
                            onClick={() => togglePlatform(plat)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#15803D] text-white border-[#15803D]'
                                : 'bg-white text-[#4B5563] border-[#DCE8DF] hover:bg-[#EBF9EE]'
                            }`}
                          >
                            {plat}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="clip-intro" className="block text-sm font-medium text-[#111827] mb-1.5">
                      Short introduction <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="clip-intro"
                      rows={4}
                      required
                      maxLength={3000}
                      value={intro}
                      onChange={(e) => setIntro(e.target.value)}
                      placeholder="Tell us about the editing tools you use and the type of short-form clips you create..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                    />
                  </div>

                  <Button type="submit" size="lg" className="w-full rounded-full" disabled={submitting}>
                    {submitting ? 'Submitting Application...' : 'Submit Clipper Application'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* How clipper workflow works */}
        <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="font-display text-3xl font-extrabold text-[#111827]">
              How it works for clippers
            </h2>
            <p className="text-sm text-[#4B5563]">
              A straightforward process from application to campaign-end payout.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {clipperSteps.map((s) => (
              <div key={s.step} className="rounded-2xl bg-white border border-[#E5EDE7] p-6 space-y-2.5">
                <span className="inline-block text-xs font-extrabold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-full">
                  Step {s.step}
                </span>
                <h3 className="font-display text-lg font-bold text-[#111827]">{s.title}</h3>
                <p className="text-sm text-[#4B5563] leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
