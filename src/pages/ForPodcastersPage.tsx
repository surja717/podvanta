import { useState } from 'react'
import { CheckCircle2, AlertCircle, Scissors, Share2, Users, DollarSign, BarChart3 } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'
import { isValidEmail, isValidHttpUrl, usePageSeo } from '../lib/seo'

const benefits = [
  { icon: Scissors, text: 'Turn long episodes into short clips.' },
  { icon: Share2, text: 'Reach audiences across multiple platforms.' },
  { icon: Users, text: 'Work with a distributed network of clippers.' },
  { icon: DollarSign, text: 'Pay according to an agreed campaign budget.' },
  { icon: BarChart3, text: 'Receive transparent campaign reports.' },
]

export function ForPodcastersPage() {
  usePageSeo({
    title: 'For Podcasters — Podvanta Clipping Campaign Agency',
    description:
      'Get your podcast discovered everywhere. Turn long-form episodes into short clips distributed across YouTube Shorts, Instagram Reels, and TikTok.',
    path: '/for-podcasters',
  })

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [podcastName, setPodcastName] = useState('')
  const [podcastUrl, setPodcastUrl] = useState('')
  const [monthlyEpisodes, setMonthlyEpisodes] = useState('4 episodes / month')
  const [campaignBudget, setCampaignBudget] = useState('$100')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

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
    if (podcastName.trim().length < 2) {
      setError('Please enter your podcast name.')
      return
    }
    if (!isValidHttpUrl(podcastUrl)) {
      setError('Please enter a valid podcast website or channel URL starting with https:// or http://.')
      return
    }

    setSubmitting(true)
    const { error: dbErr } = await supabase.from('campaign_inquiries').insert({
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      podcast_name: podcastName.trim(),
      podcast_url: podcastUrl.trim(),
      monthly_episodes: monthlyEpisodes.trim(),
      campaign_budget: campaignBudget.trim(),
      message: message.trim(),
      status: 'new',
    })
    setSubmitting(false)

    if (dbErr) {
      setError(
        'We could not save your inquiry right now. Please try again or email us directly at surjasarkar304@gmail.com.'
      )
      return
    }

    setSubmitted(true)
    setFullName('')
    setEmail('')
    setPodcastName('')
    setPodcastUrl('')
    setMessage('')
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-[#111827]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-white border-b border-[#E5EDE7] py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-start">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-6">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full">
                For Podcasters
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.08]">
                Get Your Podcast Discovered Everywhere.
              </h1>
              <p className="text-base text-[#4B5563] leading-relaxed">
                Podvanta manages the end-to-end clipping workflow so your episodes reach new
                audiences on YouTube Shorts, Instagram Reels, and TikTok.
              </p>

              <ul className="space-y-3.5 pt-2">
                {benefits.map((b) => {
                  const Icon = b.icon
                  return (
                    <li key={b.text} className="flex items-center gap-3 text-sm text-[#111827] font-medium">
                      <span className="w-8 h-8 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      {b.text}
                    </li>
                  )
                })}
              </ul>

              <div className="rounded-2xl bg-[#EBF9EE] border border-[#BBF7D0] p-4 text-xs text-[#166534] leading-relaxed">
                Submissions are reviewed manually by the Podvanta team. Submitting this form does
                not automatically book or charge a campaign—budget and terms are agreed before launch.
              </div>
            </div>

            {/* Right Inquiry Form */}
            <div
              id="campaign-form"
              className="lg:col-span-7 bg-[#F7FAF8] rounded-3xl border border-[#DCE8DF] p-6 sm:p-8 shadow-sm"
            >
              <h2 className="font-display text-2xl font-bold text-[#111827] mb-1">
                Start Your Campaign
              </h2>
              <p className="text-sm text-[#4B5563] mb-6">
                Tell us about your show and proposed budget. We will review and follow up by email.
              </p>

              {submitted ? (
                <div className="rounded-2xl bg-white border border-[#BBF7D0] p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#111827]">
                    Inquiry Submitted for Review
                  </h3>
                  <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed">
                    Thank you. The Podvanta team has received your campaign inquiry and will review
                    your podcast details before reaching out to discuss budget and next steps.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full mt-2"
                    onClick={() => setSubmitted(false)}
                  >
                    Submit another inquiry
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
                      <label htmlFor="pod-name" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Full name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="pod-name"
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
                      <label htmlFor="pod-email" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="pod-email"
                        type="email"
                        required
                        maxLength={254}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@podcast.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="show-name" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Podcast name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="show-name"
                        type="text"
                        required
                        maxLength={160}
                        value={podcastName}
                        onChange={(e) => setPodcastName(e.target.value)}
                        placeholder="Name of your show"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      />
                    </div>
                    <div>
                      <label htmlFor="show-url" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Podcast website or channel URL <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="show-url"
                        type="url"
                        required
                        maxLength={500}
                        value={podcastUrl}
                        onChange={(e) => setPodcastUrl(e.target.value)}
                        placeholder="https://youtube.com/@yourshow"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="monthly-eps" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Monthly podcast episode count <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="monthly-eps"
                        value={monthlyEpisodes}
                        onChange={(e) => setMonthlyEpisodes(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      >
                        <option value="1–2 episodes / month">1–2 episodes / month</option>
                        <option value="4 episodes / month">4 episodes / month</option>
                        <option value="5–8 episodes / month">5–8 episodes / month</option>
                        <option value="9+ episodes / month">9+ episodes / month</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="camp-budget" className="block text-sm font-medium text-[#111827] mb-1.5">
                        Campaign budget (payout pool) <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="camp-budget"
                        value={campaignBudget}
                        onChange={(e) => setCampaignBudget(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                      >
                        <option value="$100">$100 (+ $35 mgmt fee)</option>
                        <option value="$200">$200 (+ $70 mgmt fee)</option>
                        <option value="$400">$400 (+ $140 mgmt fee)</option>
                        <option value="$750">$750 (+ $262.50 mgmt fee)</option>
                        <option value="$1,000+">$1,000+ (custom quote)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pod-msg" className="block text-sm font-medium text-[#111827] mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="pod-msg"
                      rows={4}
                      maxLength={3000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your goals, preferred platforms, or any content guidelines..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE8DF] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                    />
                  </div>

                  <Button type="submit" size="lg" className="w-full rounded-full" disabled={submitting}>
                    {submitting ? 'Submitting Inquiry...' : 'Submit Campaign Inquiry'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
