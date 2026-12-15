import { Link } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'

const comparison = [
  { feature: 'Podcast profiles', free: '1 profile', pro: '1+ profiles' },
  { feature: 'Monthly bookings', free: 'Up to 5 / month', pro: 'Unlimited (fair-use)' },
  { feature: 'Public booking page', free: true, pro: true },
  { feature: 'Custom branding', free: false, pro: true },
  { feature: 'Advanced guest forms', free: false, pro: true },
  { feature: 'Booking approval workflow', free: false, pro: true },
  { feature: 'Email reminders', free: false, pro: true },
  { feature: 'Booking analytics', free: false, pro: true },
]

export function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F6FBF7] flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#111827]">
            Simple, Transparent Pricing
          </h1>
          <p className="text-[#4B5563] mt-3 text-base sm:text-lg">
            Start free. Upgrade when you’re ready for unlimited bookings and custom branding.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card className="p-7 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111827]">5-Day Free Trial</h2>
              <p className="text-sm text-[#4B5563] mt-1">Full access, zero commitment</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">$0</span>
                <span className="text-sm text-[#4B5563]">/5 days</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> No payment details required</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Full product access during the trial</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Trial ends automatically after five days</li>
              </ul>
            </div>
            <Link to="/auth/signup" className="mt-8 block">
              <Button variant="outline" className="w-full">Start 5-Day Free Trial</Button>
            </Link>
          </Card>

          <Card className="p-7 flex flex-col justify-between border-2 border-[#22C55E] relative">
            <Badge variant="pro" className="absolute -top-3 right-6">Most Popular</Badge>
            <div>
              <h2 className="font-display text-xl font-bold text-[#111827]">Pro Monthly</h2>
              <p className="text-sm text-[#4B5563] mt-1">For serious podcasters</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">$4.99</span>
                <span className="text-sm text-[#4B5563]">/month</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Unlimited bookings (fair-use)</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Custom branding</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Advanced guest forms</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Booking approval</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Email reminders</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Booking analytics</li>
              </ul>
            </div>
            <Link to="/auth/signup" className="mt-8 block">
              <Button className="w-full">Start Free, Upgrade Later</Button>
            </Link>
          </Card>

          <Card className="p-7 flex flex-col justify-between relative">
            <Badge variant="confirmed" className="absolute -top-3 right-6">Best Value</Badge>
            <div>
              <h2 className="font-display text-xl font-bold text-[#111827]">Pro Yearly</h2>
              <p className="text-sm text-[#4B5563] mt-1">Annual billing · Best value</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">$24.99</span>
                <span className="text-sm text-[#4B5563]">/year</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> All Pro features</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Annual billing</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#15803D]" /> Best value pricing</li>
              </ul>
            </div>
            <Link to="/auth/signup" className="mt-8 block">
              <Button variant="secondary" className="w-full">Choose Yearly</Button>
            </Link>
          </Card>
        </div>

        {/* Comparison Table */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b border-[#E2EFE6]">
            <h3 className="font-display text-xl font-bold text-[#111827]">Free vs. Pro Comparison</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F6FBF7] border-b border-[#E2EFE6] text-xs font-semibold text-[#4B5563]">
                  <th className="py-3.5 px-6">Feature</th>
                  <th className="py-3.5 px-6">Free</th>
                  <th className="py-3.5 px-6">Pro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EFE6]">
                {comparison.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-3.5 px-6 font-medium text-[#111827]">{row.feature}</td>
                    <td className="py-3.5 px-6 text-[#4B5563]">
                      {typeof row.free === 'boolean' ? (
                        row.free ? (
                          <Check className="w-4 h-4 text-[#15803D]" />
                        ) : (
                          <X className="w-4 h-4 text-gray-300" />
                        )
                      ) : (
                        row.free
                      )}
                    </td>
                    <td className="py-3.5 px-6 font-medium text-[#15803D]">
                      {typeof row.pro === 'boolean' ? (
                        row.pro ? (
                          <Check className="w-4 h-4 text-[#15803D]" />
                        ) : (
                          <X className="w-4 h-4 text-gray-300" />
                        )
                      ) : (
                        row.pro
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  )
}
