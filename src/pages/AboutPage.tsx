import { Link } from 'react-router-dom'
import { ArrowRight, Target, ShieldCheck, Layers, Mail } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/Button'
import { usePageSeo } from '../lib/seo'

const principles = [
  {
    icon: Target,
    title: 'Performance-Driven Distribution',
    description:
      'Campaigns are structured around verified qualified views rather than vague promises, aligning podcasters and independent clippers around clear rules.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparency First',
    description:
      'Campaign budgets and management fees are clearly separated. Every campaign starts with written scope, pricing, and unused-budget terms.',
  },
  {
    icon: Layers,
    title: 'End-to-End Management',
    description:
      'From onboarding and clipper recruitment to quality control, verification, payout calculation, and reporting, Podvanta manages the workflow so creators can stay focused on their shows.',
  },
]

export function AboutPage() {
  usePageSeo({
    title: 'About — Podvanta Clipping Campaign Agency',
    description:
      'Learn about Podvanta, a performance-based podcast clipping campaign management agency connecting podcasters with independent clippers.',
    path: '/about',
  })

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-[#111827]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-[#E5EDE7] py-16 sm:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full mb-5">
              About Podvanta
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.08]">
              Turn Podcasts Into Views.
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-[#374151] leading-relaxed font-medium">
              &ldquo;We believe great podcast conversations deserve to reach audiences beyond their
              original platforms. Podvanta helps creators distribute those conversations through a
              performance-driven clipping network.&rdquo;
            </p>
          </div>
        </section>

        {/* What We Do */}
        <section className="py-16 sm:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#111827]">
                How We Approach Clipping Campaigns
              </h2>
              <p className="mt-3 text-base text-[#4B5563]">
                Podvanta operates as a dedicated clipping campaign management agency focused on
                YouTube Shorts, Instagram Reels, and TikTok.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {principles.map((p) => {
                const Icon = p.icon
                return (
                  <div
                    key={p.title}
                    className="bg-white rounded-3xl border border-[#E5EDE7] p-7 shadow-sm"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#EBF9EE] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#111827]">{p.title}</h3>
                    <p className="mt-2.5 text-sm text-[#4B5563] leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Contact & CTA */}
        <section className="pb-16 sm:pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-[#E5EDE7] p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-4">
                  <Mail className="w-5 h-5" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#111827]">
                  Get in Touch
                </h2>
                <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                  Have questions about launching a campaign, joining as a clipper, or how our
                  verification and fee model works? Reach out anytime.
                </p>
                <p className="mt-4 text-sm font-semibold text-[#15803D]">
                  <a href="mailto:surjasarkar304@gmail.com" className="hover:underline">
                    surjasarkar304@gmail.com
                  </a>
                </p>
              </div>
              <div className="mt-6">
                <Link to="/contact">
                  <Button
                    variant="outline"
                    className="border-[#DCE8DF] text-[#111827] hover:bg-[#EBF9EE]"
                  >
                    Visit Contact Page
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="bg-[#14532D] text-white rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold">
                  Work With Podvanta
                </h2>
                <p className="mt-2 text-sm text-[#DCFCE7] leading-relaxed">
                  Whether you host a podcast looking for wider short-form distribution or edit
                  short-form clips and want to apply to our network, start here.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/for-podcasters#campaign-form">
                  <Button className="bg-white text-[#14532D] hover:bg-[#EBF9EE]">
                    Start a Campaign
                  </Button>
                </Link>
                <Link to="/for-clippers#apply-form">
                  <Button
                    variant="outline"
                    className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                  >
                    Become a Clipper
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
