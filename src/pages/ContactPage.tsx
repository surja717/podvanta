import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, CheckCircle2, AlertCircle, Send, ArrowRight } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'
import { isValidEmail, usePageSeo } from '../lib/seo'

export function ContactPage() {
  usePageSeo({
    title: 'Contact — Podvanta Clipping Campaign Agency',
    description:
      'Contact the Podvanta team at surjasarkar304@gmail.com or send a message about podcast clipping campaigns, clipper applications, or general inquiries.',
    path: '/contact',
  })

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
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
    if (subject.trim().length < 2) {
      setError('Please enter a subject.')
      return
    }
    if (message.trim().length < 5) {
      setError('Please enter a short message (at least 5 characters).')
      return
    }

    setSubmitting(true)
    const { error: dbErr } = await supabase.from('contact_messages').insert({
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      status: 'new',
    })
    setSubmitting(false)

    if (dbErr) {
      setError(
        'We could not send your message right now. Please try again or email us directly at surjasarkar304@gmail.com.'
      )
      return
    }

    setSubmitted(true)
    setFullName('')
    setEmail('')
    setSubject('')
    setMessage('')
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-[#111827]">
      <Navbar />

      <main className="flex-1 py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-start">
          {/* Left Info */}
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full">
              Contact Us
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.08]">
              Let&rsquo;s Talk About Your Podcast.
            </h1>
            <p className="text-base text-[#4B5563] leading-relaxed">
              Questions about launching a clipping campaign, applying as a clipper, or our pricing
              and verification process? Send us a message and our team will review it.
            </p>

            <div className="bg-white rounded-2xl border border-[#E5EDE7] p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Email Support
                </p>
                <a
                  href="mailto:surjasarkar304@gmail.com"
                  className="text-base font-bold text-[#111827] hover:text-[#15803D] transition-colors"
                >
                  surjasarkar304@gmail.com
                </a>
              </div>
            </div>

            <div className="bg-[#EBF9EE] rounded-2xl border border-[#BBF7D0] p-5 space-y-3">
              <p className="text-sm font-bold text-[#14532D]">Looking for a specific form?</p>
              <div className="flex flex-col gap-2 text-sm">
                <Link
                  to="/for-podcasters#campaign-form"
                  className="inline-flex items-center justify-between font-medium text-[#166534] hover:text-[#14532D]"
                >
                  <span>Podcaster Campaign Inquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/for-clippers#apply-form"
                  className="inline-flex items-center justify-between font-medium text-[#166534] hover:text-[#14532D]"
                >
                  <span>Clipper Application Form</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5EDE7] p-6 sm:p-8 shadow-sm">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#111827]">
                  Message Received
                </h2>
                <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed">
                  Thank you for contacting Podvanta. Our team has received your message and will
                  follow up by email.
                </p>
                <Button
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                  className="border-[#DCE8DF] text-[#111827] hover:bg-[#EBF9EE]"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#111827]">
                    Send a Message
                  </h2>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    All fields are required. Messages are reviewed manually by the Podvanta team.
                  </p>
                </div>

                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-[#111827] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      maxLength={120}
                      required
                      className="w-full rounded-xl border border-[#DCE8DF] bg-[#F7FAF8] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-[#111827] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      maxLength={254}
                      required
                      className="w-full rounded-xl border border-[#DCE8DF] bg-[#F7FAF8] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-[#111827] mb-1.5">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Campaign question, clipper application, partnership..."
                    maxLength={200}
                    required
                    className="w-full rounded-xl border border-[#DCE8DF] bg-[#F7FAF8] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D]"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[#111827] mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help?"
                    maxLength={3000}
                    required
                    className="w-full rounded-xl border border-[#DCE8DF] bg-[#F7FAF8] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D] resize-y"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full bg-[#15803D] hover:bg-[#166534] text-white"
                >
                  {submitting ? 'Sending Message...' : 'Send Message'}
                  {!submitting && <Send className="w-4 h-4 ml-2" />}
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
