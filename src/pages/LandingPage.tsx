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
} from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { PandaMascot } from '../components/PandaMascot'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

const features = [
  {
    icon: CalendarCheck,
    title: 'Personal Booking Pages',
    description:
      'Share one clean booking link with your bio, social links, and session details — ready for clients, guests, and collaborators.',
  },
  {
    icon: Globe,
    title: 'Automatic Timezone Conversion',
    description:
      'Invitees see available slots in their local timezone while you stay anchored to yours. Zero back-and-forth emails.',
  },
  {
    icon: Clock,
    title: 'Flexible Availability Management',
    description:
      'Set weekly hours, multiple intervals per day, session durations, buffer times, and minimum booking notice.',
  },
  {
    icon: ShieldCheck,
    title: 'Booking Approval Controls',
    description:
      'Review incoming booking requests and approve or cancel them with one click from your host dashboard.',
  },
  {
    icon: Users,
    title: 'Guest & Client Information',
    description:
      'Collect meeting topics, short introductions, websites, and custom pre-session questions upfront.',
  },
  {
    icon: Sliders,
    title: 'Profile Customisation',
    description:
      'Personalize your public booking page with your profile photo, custom URL slug, and booking instructions.',
  },
]

const audiences = [
  {
    icon: Mic,
    title: 'Podcast Hosts',
    description: 'Book podcast guests and interviews without endless email threads.',
  },
  {
    icon: Video,
    title: 'Content Creators',
    description: 'Manage brand collaborations, creator chats, and media meetings.',
  },
  {
    icon: Briefcase,
    title: 'Freelancers',
    description: 'Schedule client discovery calls and project check-ins effortlessly.',
  },
  {
    icon: UserCheck,
    title: 'Consultants',
    description: 'Organize strategy consultations with clear intake questions.',
  },
  {
    icon: GraduationCap,
    title: 'Coaches & Tutors',
    description: 'Let students and coaching clients book 1-on-1 sessions in their timezone.',
  },
  {
    icon: Building2,
    title: 'Small Businesses',
    description: 'Streamline client appointments with automated availability rules.',
  },
]

const steps = [
  {
    step: '01',
    title: 'Create your booking page',
    description: 'Add your name, bio, social links, and custom Podvanta URL in under 2 minutes.',
  },
  {
    step: '02',
    title: 'Set your availability',
    description: 'Pick your available weekdays, time intervals, session duration, and buffer time.',
  },
  {
    step: '03',
    title: 'Share your link & connect',
    description: 'Clients, guests, and collaborators pick a slot, submit their details, and book.',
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
    <div className="min-h-screen flex flex-col bg-[#F6FBF7]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-20 sm:pt-24 sm:pb-28">
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[#DCFCE7]/70 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#BBF7D0] shadow-xs text-[#15803D] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                100% Free Online Booking & Scheduling
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-[#111827] leading-[1.08]">
                Your Time.{' '}
                <span className="text-[#15803D]">Your Bookings.</span>{' '}
                One Platform.
              </h1>

              <p className="text-base sm:text-lg text-[#4B5563] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Make scheduling effortless. Create your personal booking page, share one link, and let
                clients, podcast guests, and collaborators book time with you — completely free.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link to="/auth/signup" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto px-8 py-3.5 text-base shadow-md shadow-[#15803D]/20">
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

              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm text-[#4B5563]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" /> No credit card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#15803D]" /> Setup in 2 minutes
                </span>
              </div>
            </div>

            {/* Hero Mascot + Live Card */}
            <div className="lg:col-span-6 flex flex-col items-center relative">
              <div className="relative bg-white rounded-3xl border border-[#D1FAE5] p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(21,128,61,0.18)] w-full max-w-md flex flex-col items-center">
                <div className="w-full flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#EBF9EE] px-3 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                    Booking Page Ready
                  </span>
                  <span className="text-xs text-[#4B5563]">UTC Auto-Sync</span>
                </div>
                <PandaMascot variant="hero" className="w-60 sm:w-68" />
                <div className="w-full mt-4 pt-4 border-t border-[#E2EFE6] grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-[#F6FBF7] py-2 px-2">
                    <p className="text-[11px] text-[#4B5563]">10:00 AM</p>
                    <p className="text-xs font-bold text-[#15803D]">Available</p>
                  </div>
                  <div className="rounded-xl bg-[#15803D] py-2 px-2 text-white">
                    <p className="text-[11px] text-green-100">11:30 AM</p>
                    <p className="text-xs font-bold">Selected</p>
                  </div>
                  <div className="rounded-xl bg-[#F6FBF7] py-2 px-2">
                    <p className="text-[11px] text-[#4B5563]">2:00 PM</p>
                    <p className="text-xs font-bold text-[#15803D]">Available</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Preview Strip */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <Card className="p-6 sm:p-8 bg-white border-[#D1FAE5]">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <Badge variant="confirmed">Calm Workspace</Badge>
              <h2 className="font-display text-2xl font-bold text-[#111827] mt-2">
                Everything you need in one place
              </h2>
            </div>
            <Link to="/dashboard">
              <Button variant="secondary" size="sm">
                Explore Dashboard →
              </Button>
            </Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#F6FBF7] border border-[#E2EFE6] p-5">
              <p className="text-xs font-medium text-[#4B5563]">Total Bookings</p>
              <p className="font-display text-3xl font-extrabold text-[#111827] mt-1">12</p>
              <p className="text-xs text-[#15803D] font-medium mt-1">10 confirmed · 2 pending</p>
            </div>
            <div className="rounded-2xl bg-[#F6FBF7] border border-[#E2EFE6] p-5">
              <p className="text-xs font-medium text-[#4B5563]">Next Session</p>
              <p className="font-display text-lg font-bold text-[#111827] mt-1">Riya Sharma</p>
              <p className="text-xs text-[#4B5563] mt-1">Dec 15, 2026 · 7:30 PM IST</p>
            </div>
            <div className="rounded-2xl bg-[#F6FBF7] border border-[#E2EFE6] p-5">
              <p className="text-xs font-medium text-[#4B5563]">Meeting Topic</p>
              <p className="font-display text-lg font-bold text-[#111827] mt-1">AI in Education</p>
              <p className="text-xs text-[#15803D] font-medium mt-1">Approved & scheduled ✓</p>
            </div>
          </div>
        </Card>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full mb-3">
            Features
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111827]">
            Scheduling built for modern work
          </h2>
          <p className="text-[#4B5563] mt-3">
            Everything you need to share your availability, collect details, and manage bookings.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon
            return (
              <Card
                key={f.title}
                className="p-6 hover:border-[#86EFAC] hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#111827]">{f.title}</h3>
                <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">{f.description}</p>
              </Card>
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
                <Card
                  key={a.title}
                  className="p-6 bg-[#F6FBF7]/70 hover:bg-white hover:border-[#86EFAC] transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111827]">{a.title}</h3>
                  <p className="text-sm text-[#4B5563] mt-1.5 leading-relaxed">{a.description}</p>
                </Card>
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
              <Card key={s.step} className="p-6">
                <span className="inline-block font-display text-sm font-extrabold text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full">
                  Step {s.step}
                </span>
                <h3 className="font-display text-lg font-bold text-[#111827] mt-4">{s.title}</h3>
                <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">{s.description}</p>
              </Card>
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
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#15803D] text-white p-8 sm:p-12 text-center shadow-xl shadow-[#15803D]/15">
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
                className="bg-white text-[#15803D] hover:bg-[#EBF9EE] px-8 font-bold"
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
