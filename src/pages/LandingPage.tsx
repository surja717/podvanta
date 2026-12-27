import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Sparkles,
  Mic,
  Globe,
  ShieldCheck,
  Users,
  Briefcase,
  Video,
  GraduationCap,
  Building2,
  UserCheck,
  Sliders,
  CheckCircle2,
  Zap,
  Calendar,
} from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { PandaMascot } from '../components/PandaMascot'
import { Button } from '../components/ui/Button'

const features = [
  {
    icon: CalendarCheck,
    title: 'Personal Booking Pages',
    description:
      'One clean link with your bio, photo, and session details — ready for clients, podcast guests, and collaborators.',
  },
  {
    icon: Globe,
    title: 'Automatic Timezone Sync',
    description:
      'Invitees see slots in their local timezone while you stay anchored to yours. Zero back-and-forth emails.',
  },
  {
    icon: Clock,
    title: 'Flexible Availability',
    description:
      'Set weekly hours, multiple intervals per day, session durations, buffer times, and minimum notice.',
  },
  {
    icon: ShieldCheck,
    title: 'Booking Approval Controls',
    description:
      'Review incoming requests and approve or cancel them with one click from your dashboard.',
  },
  {
    icon: Users,
    title: 'Custom Intake Questions',
    description:
      'Collect meeting topics, short intros, websites, and custom pre-session questions upfront.',
  },
  {
    icon: Sliders,
    title: 'Profile Customisation',
    description:
      'Personalize your public page with your profile photo, custom URL slug, and booking instructions.',
  },
]

const audiences = [
  { icon: Mic, title: 'Podcast Hosts', description: 'Book guests and interviews without endless email threads.' },
  { icon: Video, title: 'Content Creators', description: 'Manage brand collaborations and creator chats.' },
  { icon: Briefcase, title: 'Freelancers', description: 'Schedule client discovery calls and project check-ins.' },
  { icon: UserCheck, title: 'Consultants', description: 'Organize strategy sessions with clear intake questions.' },
  { icon: GraduationCap, title: 'Coaches & Tutors', description: 'Let students book 1-on-1 sessions in their timezone.' },
  { icon: Building2, title: 'Small Businesses', description: 'Streamline client appointments with automated rules.' },
]

const steps = [
  {
    step: '01',
    title: 'Create your booking page',
    description: 'Add your name, bio, photo, and custom Podvanta URL in under 2 minutes.',
  },
  {
    step: '02',
    title: 'Set your availability',
    description: 'Pick your weekdays, time intervals, session duration, and buffer time.',
  },
  {
    step: '03',
    title: 'Share your link & connect',
    description: 'Clients and guests pick a slot, submit their details, and book.',
  },
]

const faqs = [
  {
    q: 'Do my guests or clients need to create an account?',
    a: 'No! Anyone can open your public Podvanta link, pick a date and time, fill in their details, and book without signing up.',
  },
  {
    q: 'Is Podvanta really free?',
    a: 'Yes! Podvanta is 100% free for everyone — no trials, no credit card required, and no hidden fees.',
  },
  {
    q: 'Can I approve bookings before they are confirmed?',
    a: 'Yes, you can enable booking approval so new requests land in Pending until you approve them.',
  },
  {
    q: 'What happens when an invitee is in a different timezone?',
    a: 'Podvanta stores all times in UTC and automatically converts available slots to your invitee’s selected timezone.',
  },
]

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FBF7] text-[#111827]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
        <div
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[900px] h-[460px] rounded-full bg-gradient-to-b from-[#BBF7D0]/60 to-[#DCFCE7]/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#BBF7D0] shadow-xs text-[#15803D] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                100% Free Online Booking & Scheduling
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-tight text-[#111827] leading-[1.06]">
                Your Time.{' '}
                <span className="text-[#15803D] underline decoration-[#86EFAC] decoration-4 underline-offset-4">
                  Your Bookings.
                </span>{' '}
                One Platform.
              </h1>

              <p className="text-base sm:text-lg text-[#4B5563] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Make scheduling effortless. Create your personal booking page, share one link, and let
                clients, podcast guests, and collaborators book time with you — completely free.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link to="/auth/signup" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto px-8 py-3.5 text-base shadow-lg shadow-[#15803D]/25">
                    Get Started Free
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href="#features" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto px-7 py-3.5 text-base bg-white">
                    Explore Features
                  </Button>
                </a>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm text-[#4B5563]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" /> No credit card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#15803D]" /> Ready in 2 minutes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#15803D]" /> Auto timezone sync
                </span>
              </div>
            </div>

            {/* Right Interactive Booking Mockup */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-lg rounded-3xl bg-white border border-[#D1FAE5] shadow-[0_28px_70px_-15px_rgba(21,128,61,0.20)] overflow-hidden">
                {/* Browser-style header */}
                <div className="px-5 py-3.5 bg-[#F6FBF7] border-b border-[#E2EFE6] flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
                  </div>
                  <span className="text-[11px] font-medium text-[#4B5563] bg-white px-3 py-0.5 rounded-full border border-[#E2EFE6]">
                    podvanta.xyz/book/you
                  </span>
                  <span className="text-[11px] font-semibold text-[#15803D]">Live</span>
                </div>

                <div className="p-6 space-y-5">
                  {/* Host profile row */}
                  <div className="flex items-center gap-4">
                    <PandaMascot variant="avatar" className="w-14 h-14 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-display font-bold text-[#111827] truncate">Your Booking Page</p>
                        <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                      </div>
                      <p className="text-xs text-[#4B5563]">45 min session · Automatic timezone</p>
                    </div>
                  </div>

                  {/* Mini Calendar + Slots */}
                  <div className="grid grid-cols-12 gap-4 bg-[#F6FBF7] rounded-2xl p-4 border border-[#E2EFE6]">
                    <div className="col-span-7 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-[#111827]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#15803D]" /> Select Date
                        </span>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                          <span key={i} className="text-[#4B5563] font-medium py-0.5">{d}</span>
                        ))}
                        {[12, 13, 14, 15, 16, 17, 18].map((day) => (
                          <span
                            key={day}
                            className={`py-1 rounded-lg font-semibold ${
                              day === 15
                                ? 'bg-[#15803D] text-white'
                                : day === 14 || day === 16 || day === 17
                                  ? 'bg-white text-[#111827] border border-[#E2EFE6]'
                                  : 'text-gray-300'
                            }`}
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-5 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#4B5563]">Available Slots</p>
                      <div className="py-1.5 px-2.5 rounded-lg bg-white border border-[#E2EFE6] text-xs font-semibold text-[#111827] text-center">
                        10:00 AM
                      </div>
                      <div className="py-1.5 px-2.5 rounded-lg bg-[#15803D] text-xs font-semibold text-white text-center shadow-xs">
                        11:30 AM ✓
                      </div>
                      <div className="py-1.5 px-2.5 rounded-lg bg-white border border-[#E2EFE6] text-xs font-semibold text-[#111827] text-center">
                        2:00 PM
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full mb-3">
            Features
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111827]">
            Everything you need to book effortlessly
          </h2>
          <p className="text-[#4B5563] mt-3">
            Clean, fast, and thoughtfully designed for hosts, creators, and professionals.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-[#E2EFE6] p-6 shadow-xs hover:border-[#86EFAC] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#111827]">{f.title}</h3>
                <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">{f.description}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Target Audience Section */}
      <section className="py-16 sm:py-20 bg-white border-y border-[#E2EFE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full mb-3">
              Who It’s For
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111827]">
              Made for everyone who books time
            </h2>
            <p className="text-[#4B5563] mt-3">
              From podcast guest booking to client consultations, Podvanta adapts to your workflow.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {audiences.map((a) => {
              const Icon = a.icon
              return (
                <div
                  key={a.title}
                  className="rounded-2xl border border-[#E2EFE6] bg-[#F6FBF7]/70 p-6 hover:bg-white hover:border-[#86EFAC] hover:shadow-sm transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111827]">{a.title}</h3>
                  <p className="text-sm text-[#4B5563] mt-1.5 leading-relaxed">{a.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-[#EBF9EE]/70 border-b border-[#E2EFE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111827]">
              How Podvanta works
            </h2>
            <p className="text-[#4B5563] mt-3">Go from signup to your first confirmed booking in minutes.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div key={s.step} className="bg-white rounded-2xl border border-[#E2EFE6] p-6 shadow-xs">
                <span className="inline-block font-display text-sm font-extrabold text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full">
                  Step {s.step}
                </span>
                <h3 className="font-display text-lg font-bold text-[#111827] mt-4">{s.title}</h3>
                <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 sm:py-20 bg-white border-b border-[#E2EFE6]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-extrabold text-[#111827] text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {faqs.map((item) => (
              <div key={item.q} className="p-5 rounded-2xl bg-[#F6FBF7] border border-[#E2EFE6]">
                <h3 className="font-display font-bold text-[#111827] text-base">{item.q}</h3>
                <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-br from-[#15803D] to-[#166534] text-white p-8 sm:p-12 text-center shadow-xl shadow-[#15803D]/20">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
            Ready to simplify your scheduling?
          </h2>
          <p className="text-green-100 mt-2.5 max-w-xl mx-auto text-sm sm:text-base">
            Create your free Podvanta booking page in minutes and start accepting bookings today.
          </p>
          <div className="mt-6">
            <Link to="/auth/signup">
              <Button
                size="lg"
                className="bg-white text-[#15803D] hover:bg-[#EBF9EE] px-8 font-bold shadow-sm"
              >
                Create Your Free Page →
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#F6FBF7] border-t border-[#E2EFE6] py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PandaMascot variant="logo" className="w-7 h-7" />
            <span className="font-display font-bold text-[#111827]">Podvanta</span>
            <span className="text-xs text-[#4B5563] ml-2">© 2026 Podvanta · Book better. Connect smarter.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#4B5563]">
            <a href="#features" className="hover:text-[#15803D]">Features</a>
            <Link to="/auth/signin" className="hover:text-[#15803D]">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
