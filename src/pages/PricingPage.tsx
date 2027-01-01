import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Calculator,
  Info,
  Wallet,
  Percent,
  Eye,
} from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/Button'
import { usePageSeo } from '../lib/seo'

const CPM_RATE = 1 // $1 per 1,000 qualified views
const MANAGEMENT_FEE_RATE = 0.35 // 35% of approved campaign budget, charged separately

export function PricingPage() {
  usePageSeo({
    title: 'Pricing — Podvanta Clipping Campaign Agency',
    description:
      'Transparent, performance-based podcast clipping campaign pricing. Campaign budget funds clipper payouts at $1 per 1,000 qualified views, plus a separate 35% management fee.',
    path: '/pricing',
  })

  const [budget, setBudget] = useState<number>(100)
  const managementFee = Math.round(budget * MANAGEMENT_FEE_RATE * 100) / 100
  const totalCost = Math.round((budget + managementFee) * 100) / 100
  const maxQualifiedViews = Math.floor((budget / CPM_RATE) * 1000)

  const formatUsd = (amount: number) =>
    amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    })

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-[#111827]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-[#E5EDE7] py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full mb-5">
              Transparent Pricing
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.08]">
              Simple, Performance-Based Campaign Pricing
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-2xl mx-auto">
              Every Podvanta campaign separates your clipper payout budget from our agency
              management fee—so you always know exactly where every dollar goes. Campaigns start at{' '}
              <strong className="text-[#111827]">$100</strong> (+ $35 separate management fee).
            </p>
          </div>
        </section>

        {/* Core 3 Pillars */}
        <section className="py-14 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl border border-[#E5EDE7] p-7 shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-[#EBF9EE] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center mb-5">
                <Wallet className="w-5 h-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#111827]">
                Campaign Budget
              </h2>
              <p className="mt-2.5 text-sm text-[#4B5563] leading-relaxed">
                Your approved payout pool dedicated exclusively to compensating clippers for
                verified qualified views. Campaign budget is{' '}
                <strong className="text-[#111827]">not</strong> Podvanta revenue.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#E5EDE7] p-7 shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-[#EBF9EE] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center mb-5">
                <Eye className="w-5 h-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#111827]">
                $1 CPM Payout Rate
              </h2>
              <p className="mt-2.5 text-sm text-[#4B5563] leading-relaxed">
                Proposed clipper compensation rate of{' '}
                <strong className="text-[#111827]">$1 per 1,000 qualified views</strong>. For
                example, 10,000 qualified views equals $10; 100,000 qualified views equals $100.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#E5EDE7] p-7 shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-[#EBF9EE] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center mb-5">
                <Percent className="w-5 h-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#111827]">
                35% Management Fee
              </h2>
              <p className="mt-2.5 text-sm text-[#4B5563] leading-relaxed">
                Charged separately from the campaign budget to cover campaign onboarding, clipper
                recruitment, quality control, distribution coordination, view verification, payout
                calculation, and reporting.
              </p>
            </div>
          </div>
        </section>

        {/* Worked Example + Interactive Calculator */}
        <section className="pb-16 sm:pb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-start">
            {/* Fixed Worked Example */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5EDE7] p-7 sm:p-8 shadow-sm">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-full mb-4">
                Worked Example
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#111827]">
                $400 Campaign Example
              </h2>
              <p className="mt-2 text-sm text-[#4B5563]">
                Here is how a sample campaign budget breaks down before launch:
              </p>

              <div className="mt-6 space-y-3 border-y border-[#E5EDE7] py-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#4B5563]">Approved Campaign Budget</span>
                  <span className="font-semibold text-[#111827]">$400</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#4B5563]">Management Fee (35%, separate)</span>
                  <span className="font-semibold text-[#111827]">$140</span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E5EDE7]">
                  <span className="font-bold text-[#111827]">Total Campaign Cost</span>
                  <span className="font-display text-xl font-extrabold text-[#15803D]">$540</span>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-[#374151]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                  <span>Maximum clipper payout pool: <strong>$400</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                  <span>
                    Maximum qualified views covered at $1 CPM:{' '}
                    <strong>400,000 qualified views</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                  <span>Unused budget is handled per the signed campaign agreement</span>
                </li>
              </ul>
            </div>

            {/* Interactive Estimator */}
            <div className="lg:col-span-7 bg-[#14532D] text-white rounded-3xl p-7 sm:p-9 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Calculator className="w-5 h-5 text-[#BBF7D0]" />
                </span>
                <h2 className="font-display text-2xl font-extrabold">
                  Campaign Budget Estimator
                </h2>
              </div>
              <p className="text-sm text-[#DCFCE7] leading-relaxed">
                Adjust the approved campaign budget to estimate the separate management fee, total
                cost, and maximum qualified view capacity at $1 CPM.
              </p>

              <div className="mt-7">
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="budget-range" className="text-sm font-medium text-[#DCFCE7]">
                    Approved Campaign Budget
                  </label>
                  <span className="font-display text-2xl font-extrabold text-white">
                    {formatUsd(budget)}
                  </span>
                </div>
                <input
                  id="budget-range"
                  type="range"
                  min={100}
                  max={5000}
                  step={50}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-[#86EFAC] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#BBF7D0] mt-1">
                  <span>$100</span>
                  <span>$1,000</span>
                  <span>$2,500</span>
                  <span>$5,000</span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {[100, 250, 400, 750, 1000, 2000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBudget(preset)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        budget === preset
                          ? 'bg-white text-[#14532D]'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {formatUsd(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 grid sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <p className="text-xs text-[#BBF7D0]">35% Management Fee</p>
                  <p className="mt-1 font-display text-2xl font-extrabold">
                    {formatUsd(managementFee)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <p className="text-xs text-[#BBF7D0]">Total Estimated Cost</p>
                  <p className="mt-1 font-display text-2xl font-extrabold">
                    {formatUsd(totalCost)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <p className="text-xs text-[#BBF7D0]">Max Qualified Views</p>
                  <p className="mt-1 font-display text-2xl font-extrabold">
                    {maxQualifiedViews.toLocaleString('en-US')}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-white/15">
                <p className="text-xs text-[#DCFCE7]">
                  Illustrative estimate only. Every podcaster receives a custom quote before launch.
                </p>
                <Link to="/for-podcasters#campaign-form" className="shrink-0">
                  <Button size="lg" className="bg-white text-[#14532D] hover:bg-[#EBF9EE] w-full sm:w-auto">
                    Request a Campaign Quote
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* What's Included + Disclaimers */}
        <section className="pb-16 sm:pb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-[#E5EDE7] p-7">
              <h3 className="font-display text-lg font-bold text-[#111827] mb-4">
                What the 35% Management Fee Covers
              </h3>
              <ul className="space-y-2.5 text-sm text-[#4B5563]">
                {[
                  'Campaign onboarding and brief preparation',
                  'Clipper recruitment and assignment',
                  'Clip submission intake and quality control',
                  'Distribution coordination across YouTube Shorts, Reels, and TikTok',
                  'Qualified view verification',
                  'Clipper payout calculations',
                  'Transparent campaign reporting',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#EBF9EE] rounded-3xl border border-[#BBF7D0] p-7">
              <div className="flex items-center gap-2 text-[#166534] font-display text-lg font-bold mb-4">
                <Info className="w-5 h-5" />
                Important Terms & Disclaimers
              </div>
              <ul className="space-y-2.5 text-sm text-[#166534] leading-relaxed">
                <li>
                  • Campaign budgets are dedicated to clipper payouts and are not Podvanta agency
                  revenue.
                </li>
                <li>
                  • Podvanta does not guarantee a specific number of views, followers, downloads, or
                  earnings.
                </li>
                <li>
                  • Maximum qualified view figures reflect budget capacity at $1 CPM, not a
                  guaranteed outcome.
                </li>
                <li>
                  • Any unused campaign budget at the end of a campaign is handled according to the
                  signed campaign agreement.
                </li>
                <li>
                  • Submitting an inquiry does not launch a campaign or create a payment obligation.
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
