import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardList,
  SearchCheck,
  FileSignature,
  Users,
  Scissors,
  Share2,
  Eye,
  Wallet,
  BarChart3,
  CheckCircle2,
} from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/Button'
import { usePageSeo } from '../lib/seo'

const steps = [
  {
    number: '01',
    icon: ClipboardList,
    actor: 'Podcaster',
    title: 'Submit a Campaign Inquiry',
    description:
      'Share your podcast name, channel link, monthly episode schedule, and target campaign budget through our inquiry form.',
    details: [
      'No automated charges or bookings',
      'Flexible episode formats and niches',
      'Share any specific goals or content notes',
    ],
  },
  {
    number: '02',
    icon: SearchCheck,
    actor: 'Podvanta',
    title: 'Team Review & Qualification',
    description:
      'The Podvanta team manually reviews your show, content style, episode consistency, and proposed campaign scope.',
    details: [
      'Manual review for campaign fit',
      'Clarification of clip rules and brand guidelines',
      'Alignment on target platforms',
    ],
  },
  {
    number: '03',
    icon: FileSignature,
    actor: 'Podcaster & Podvanta',
    title: 'Budget & Fee Agreement',
    description:
      'Before any campaign launches, both sides agree in writing on the approved campaign budget, the 35% management fee, and campaign terms.',
    details: [
      'Campaign budget funds clipper payouts at $1 CPM',
      '35% management fee charged separately',
      'Unused budget terms documented in the agreement',
    ],
  },
  {
    number: '04',
    icon: Users,
    actor: 'Podvanta',
    title: 'Clipper Recruitment & Assignment',
    description:
      'We recruit, vet, and assign independent clippers from our network to work on your podcast episodes with a clear creative brief.',
    details: [
      'Brief covers formatting, captions, and credits',
      'Platform focus: Shorts, Reels, and TikTok',
      'Clear submission deadlines per episode',
    ],
  },
  {
    number: '05',
    icon: Scissors,
    actor: 'Clippers & Podvanta',
    title: 'Clip Production & Quality Control',
    description:
      'Clippers turn long-form episodes into engaging short-form videos and submit them for review against campaign quality guidelines.',
    details: [
      'Review for audio clarity, framing, and captions',
      'Checks for accurate context and show attribution',
      'Revisions requested when clips miss the brief',
    ],
  },
  {
    number: '06',
    icon: Share2,
    actor: 'Clippers & Podvanta',
    title: 'Multi-Platform Distribution',
    description:
      'Approved clips are published across YouTube Shorts, Instagram Reels, and TikTok following the coordinated distribution plan.',
    details: [
      'Consistent vertical short-form formatting',
      'Coordinated rollout across supported platforms',
      'Submission links logged for tracking',
    ],
  },
  {
    number: '07',
    icon: Eye,
    actor: 'Podvanta',
    title: 'Qualified View Verification',
    description:
      'At campaign checkpoints and closeout, Podvanta reviews submitted clip links and verifies qualified views according to campaign rules.',
    details: [
      'View verification based on documented guidelines',
      'Non-qualified or invalid activity excluded',
      'Transparent breakdown per clip and platform',
    ],
  },
  {
    number: '08',
    icon: Wallet,
    actor: 'Podvanta',
    title: 'Clipper Payout Calculation',
    description:
      'Verified qualified views are used to calculate payouts for approved clippers at the campaign rate ($1 per 1,000 qualified views), up to the approved budget cap.',
    details: [
      'Example: 10,000 qualified views = $10',
      'Capped at the approved campaign budget',
      'Handled at campaign end per schedule',
    ],
  },
  {
    number: '09',
    icon: BarChart3,
    actor: 'Podcaster',
    title: 'Final Campaign Reporting',
    description:
      'You receive a clear campaign summary covering submitted clips, distribution platforms, verified qualified views, and payout totals.',
    details: [
      'Budget utilization summary',
      'Clip-by-clip and platform overview',
      'Any unused budget handled per signed agreement',
    ],
  },
]

export function HowItWorksPage() {
  usePageSeo({
    title: 'How It Works — Podvanta Clipping Campaign Agency',
    description:
      'See the step-by-step workflow of a Podvanta podcast clipping campaign—from inquiry and budget agreement to quality control, verified views, and reporting.',
    path: '/how-it-works',
  })

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-[#111827]">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="bg-white border-b border-[#E5EDE7] py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full mb-5">
              Campaign Workflow
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.08]">
              How a Podvanta Clipping Campaign Works
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-2xl mx-auto">
              Every campaign follows a structured, transparent process—managed end to end by
              Podvanta so podcasters stay focused on creating great episodes and clippers know
              exactly how payouts work.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/for-podcasters#campaign-form">
                <Button size="lg" className="bg-[#15803D] hover:bg-[#166534] text-white">
                  Start a Campaign
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/for-clippers#apply-form">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-[#DCE8DF] text-[#111827] hover:bg-[#EBF9EE]"
                >
                  Become a Clipper
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* 9-Step Timeline */}
        <section className="py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative space-y-6">
              {steps.map((step, idx) => {
                const Icon = step.icon
                return (
                  <div
                    key={step.number}
                    className="relative bg-white rounded-3xl border border-[#E5EDE7] p-6 sm:p-8 shadow-sm hover:border-[#BBF7D0] transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                      <div className="flex items-center gap-4 sm:flex-col sm:items-center sm:w-16 shrink-0">
                        <div className="w-12 h-12 rounded-2xl bg-[#EBF9EE] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-display text-xs font-extrabold tracking-widest text-[#15803D]">
                          STEP {step.number}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 mb-2">
                          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111827]">
                            {step.title}
                          </h2>
                          <span className="inline-flex items-center text-[11px] font-semibold uppercase tracking-wide text-[#166534] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full">
                            {step.actor}
                          </span>
                        </div>
                        <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                          {step.description}
                        </p>
                        <ul className="mt-4 grid sm:grid-cols-3 gap-2.5">
                          {step.details.map((detail) => (
                            <li
                              key={detail}
                              className="flex items-start gap-2 text-xs text-[#374151] bg-[#F7FAF8] border border-[#E5EDE7] rounded-xl px-3 py-2"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {idx < steps.length - 1 && (
                      <div
                        className="hidden sm:block absolute left-14 -bottom-6 w-px h-6 bg-[#DCE8DF]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Note on guarantees */}
        <section className="pb-16 sm:pb-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-[#14532D] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Ready to explore a campaign for your show?
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[#DCFCE7] leading-relaxed">
                  Campaigns are performance-based and tailored to your approved budget. Views and
                  earnings are not guaranteed, and every inquiry is reviewed manually before launch.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link to="/pricing">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                  >
                    View Pricing Model
                  </Button>
                </Link>
                <Link to="/for-podcasters#campaign-form">
                  <Button size="lg" className="bg-white text-[#14532D] hover:bg-[#EBF9EE]">
                    Start a Campaign
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
