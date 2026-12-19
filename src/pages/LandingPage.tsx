import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Sparkles,
  Check,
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
    q: 'How does the 5-Day Free Trial work?',
    a: 'Start with full product access for 5 days — $0 and no payment details required. The trial ends automatically after five days.',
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
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Online Booking & Appointment Scheduling
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#111827] leading-[1.1]">
                Your Time.{' '}
                <span className="text-[#15803D]">Your Bookings.</span>{' '}
                One Platform.
              </h1>

              <p className="text-base sm:text-lg text-[#4B5563] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Make scheduling effortless. Create your booking page, share one link, and let
                clients, guests, and collaborators book time with you.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link to="/auth/signup" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto px-7">
                    Get Started Free
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href="#features" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto px-6">
                    Explore Features
                  </Button>
                </a>
              </div>

              <div className="pt-4 flex items-center justify-center lg:justify-start gap-3 text-sm text-[#4B5563]">
                <div className="flex -space-x-2">
                  {['#DCFCE7', '#FEF3C7', '#DBEAFE', '#FCE7F3'].map((bg, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-[#111827]"
                      style={{ backgroundColor: bg }}
                    >
                      {['S', 'R', 'A', 'L'][i]}
                    </div>
                  ))}
                </div>
                <span>Built for podcast hosts, creators, freelancers & teams</span>
              </div>
            </div>

            {/* Hero Mascot + Mini Preview */}
            <div className="lg:col-span-6 flex flex-col items-center relative">
              <div className="relative bg-white rounded-3xl border border-[#E2EFE6] p-6 sm:p-8 shadow-[0_20px_50px_-12px_rgba(21,128,61,0.12)] w-full max-w-md flex flex-col items-center">
                <PandaMascot variant="hero" className="w-64 sm:w-72" />
                <div className="w-full mt-4 pt-4 border-t border-[#E2EFE6] flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#4B5563]">Live Public Page</p>
                    <p className="text-sm font-bold text-[#111827]">podvanta.xyz/book/founder-stories</p>
                  </div>
                  <Link to="/book/founder-stories">
                    <Button size="sm" variant="secondary">
                      Preview
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Preview Strip */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <Card className="p-6 sm:p-8 bg-white/90">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <Badge variant="confirmed">Interactive Preview</Badge>
              <h2 className="font-display text-2xl font-bold text-[#111827] mt-2">
                Everything you need in one calm workspace
              </h2>
            </div>
            <Link to="/dashboard">
              <Button variant="secondary" size="sm">
                Explore Dashboard →
              </Button>
            </Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#F6FBF7] border border-[#E2EFE6] p-4">
              <p className="text-xs font-medium text-[#4B5563]">Total Bookings</p>
              <p className="font-display text-2xl font-extrabold text-[#111827] mt-1">12</p>
              <p className="text-xs text-[#15803D] mt-1">10 confirmed · 2 pending</p>
            </div>
            <div className="rounded-xl bg-[#F6FBF7] border border-[#E2EFE6] p-4">
              <p className="text-xs font-medium text-[#4B5563]">Next Session</p>
              <p className="font-display text-base font-bold text-[#111827] mt-1">Riya Sharma</p>
              <p className="text-xs text-[#4B5563] mt-1">Dec 15, 2026 · 7:30 PM IST</p>
            </div>
            <div className="rounded-xl bg-[#F6FBF7] border border-[#E2EFE6] p-4">
              <p className="text-xs font-medium text-[#4B5563]">Meeting Topic</p>
              <p className="font-display text-base font-bold text-[#111827] mt-1">AI in Education</p>
              <p className="text-xs text-[#15803D] mt-1">Approved & scheduled ✓</p>
            </div>
          </div>
        </Card>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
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
              <Card key={f.title} className="p-6 hover:border-[#BBF7D0] transition-colors">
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
      <section className="py-16 bg-white border-y border-[#E2EFE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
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
                <Card key={a.title} className="p-6 bg-[#F6FBF7]/60">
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
      <section id="how-it-works" className="py-16 bg-[#EBF9EE]/70 border-b border-[#E2EFE6]">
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

      {/* Pricing Preview */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111827]">
            Simple, Transparent Pricing
          </h2>
          <p className="text-[#4B5563] mt-3">Start with a 5-day free trial. Upgrade when you’re ready.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card className="p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-[#111827]">5-Day Free Trial</h3>
              <p className="text-sm text-[#4B5563] mt-1">Full access, zero commitment</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">$0</span>
                <span className="text-sm text-[#4B5563]">/5 days</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> No payment details required</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Full product access during trial</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Ends automatically after 5 days</li>
              </ul>
            </div>
            <Link to="/auth/signup" className="mt-8 block">
              <Button variant="outline" className="w-full">Start 5-Day Trial</Button>
            </Link>
          </Card>

          <Card className="p-6 flex flex-col justify-between border-2 border-[#22C55E] relative">
            <Badge variant="pro" className="absolute -top-3 right-6">Most Popular</Badge>
            <div>
              <h3 className="font-display text-xl font-bold text-[#111827]">Pro Monthly</h3>
              <p className="text-sm text-[#4B5563] mt-1">For active hosts & professionals</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">$4.99</span>
                <span className="text-sm text-[#4B5563]">/month</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Unlimited bookings</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Custom branding</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Advanced intake forms</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Booking approval controls</li>
              </ul>
            </div>
            <Link to="/pricing" className="mt-8 block">
              <Button className="w-full">View Pro Plan</Button>
            </Link>
          </Card>

          <Card className="p-6 flex flex-col justify-between relative">
            <Badge variant="confirmed" className="absolute -top-3 right-6">Best Value</Badge>
            <div>
              <h3 className="font-display text-xl font-bold text-[#111827]">Pro Yearly</h3>
              <p className="text-sm text-[#4B5563] mt-1">Save over 58% annually</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">$24.99</span>
                <span className="text-sm text-[#4B5563]">/year</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> All Pro features</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Annual billing</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Booking analytics</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Best value pricing</li>
              </ul>
            </div>
            <Link to="/pricing" className="mt-8 block">
              <Button variant="secondary" className="w-full">Compare Plans</Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 bg-white border-t border-[#E2EFE6]">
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

      {/* Footer */}
      <footer className="bg-[#F6FBF7] border-t border-[#E2EFE6] py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PandaMascot variant="logo" className="w-7 h-7" />
            <span className="font-display font-bold text-[#111827]">Podvanta</span>
            <span className="text-xs text-[#4B5563] ml-2">© 2026 Podvanta · Book better. Connect smarter.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#4B5563]">
            <Link to="/pricing" className="hover:text-[#15803D]">Pricing</Link>
            <Link to="/book/founder-stories" className="hover:text-[#15803D]">Demo Page</Link>
            <Link to="/auth/signin" className="hover:text-[#15803D]">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
