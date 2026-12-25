
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { initializePaddle, type Paddle } from '@paddle/paddle-js'
import { Check, X } from 'lucide-react'

import { Navbar } from '../components/Navbar'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { supabase } from '../lib/supabase'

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

let paddlePromise: Promise<Paddle | undefined> | null = null

async function getPaddle() {
  if (!paddlePromise) {
    const token = import.meta.env.VITE_PADDLE_CLIENT_TOKEN
    const paddleEnvironment = import.meta.env.VITE_PADDLE_ENV

    if (!token) {
      throw new Error(
        'Paddle client token is missing. Check your Vercel environment variables.',
      )
    }

    const environment =
      paddleEnvironment === 'sandbox' ? 'sandbox' : 'production'

    paddlePromise = initializePaddle({
      environment,
      token,
    })
  }

  return paddlePromise
}

export function PricingPage() {
  const [paddle, setPaddle] = useState<Paddle>()
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null)
  const [error, setError] = useState('')

  const monthlyPriceId = import.meta.env.VITE_PADDLE_MONTHLY_PRICE_ID
  const yearlyPriceId = import.meta.env.VITE_PADDLE_YEARLY_PRICE_ID
  const paddleEnv =
    import.meta.env.VITE_PADDLE_ENV === 'sandbox' ? 'sandbox' : 'production'

  const SANDBOX_PRICE_IDS = new Set([
    'pri_01m9ng9b8mbk4p2ptdz02b06kn',
    'pri_01m9ngc1hmrp0x53h3cc012trv',
  ])
  const LIVE_PRICE_IDS = new Set([
    'pri_01ma1easr6pexvpxpt7q0w6d7v',
    'pri_01ma1ef2kskzw4b8v2xfgy1be9',
  ])

  useEffect(() => {
    let active = true

    getPaddle()
      .then((instance) => {
        if (active && instance) {
          setPaddle(instance)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not initialize Paddle.',
          )
        }
      })

    return () => {
      active = false
    }
  }, [])

  async function openCheckout(plan: 'monthly' | 'yearly') {
    setError('')

    const priceId =
      plan === 'monthly' ? monthlyPriceId : yearlyPriceId

    if (!priceId) {
      setError(
        'The selected Paddle price ID is missing. Check your Vercel environment variables.',
      )
      return
    }

    if (paddleEnv === 'production' && SANDBOX_PRICE_IDS.has(priceId)) {
      setError('Configuration error: Sandbox price ID cannot be used in Production.')
      return
    }

    if (paddleEnv === 'sandbox' && LIVE_PRICE_IDS.has(priceId)) {
      setError('Configuration error: Live price ID cannot be used in Sandbox.')
      return
    }

    setLoadingPlan(plan)

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
        throw new Error('Please sign in before subscribing.')
      }

      const instance = paddle ?? await getPaddle()

      if (!instance) {
        throw new Error(
          'Paddle could not initialize. Please refresh and try again.',
        )
      }

      setPaddle(instance)

      const rawReferral = window.Klibon?.referral?.() ?? null
      const klibonCode =
        typeof rawReferral === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(rawReferral)
          ? rawReferral
          : undefined

      instance.Checkout.open({
        items: [
          {
            priceId,
            quantity: 1,
          },
        ],
        customData: {
          user_id: user.id,
          klibon: klibonCode ?? '',
        },
        customer: user.email
          ? {
              email: user.email,
            }
          : undefined,
        settings: {
          displayMode: 'overlay',
          theme: 'light',
          locale: 'en',
        },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to open checkout.',
      )
    } finally {
      setLoadingPlan(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#F6FBF7] flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#111827]">
            Simple, Transparent Pricing
          </h1>

          <p className="text-[#4B5563] mt-3 text-base sm:text-lg">
            Get full access for five days. No payment details required.
            Continue with Pro when your trial ends.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {!paddle && !error && (
          <p className="text-center text-sm text-[#6B7280] mb-6">
            Preparing secure checkout...
          </p>
        )}

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card className="p-7 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111827]">
                5-Day Free Trial
              </h2>

              <p className="text-sm text-[#4B5563] mt-1">
                Full access, zero commitment
              </p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">
                  $0
                </span>
                <span className="text-sm text-[#4B5563]">/5 days</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#15803D]" />
                  No payment details required
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#15803D]" />
                  Full product access during the trial
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#15803D]" />
                  Trial ends automatically after five days
                </li>
              </ul>
            </div>

            <Link to="/auth/signup" className="mt-8 block">
              <Button variant="outline" className="w-full">
                Start 5-Day Free Trial
              </Button>
            </Link>
          </Card>

          <Card className="p-7 flex flex-col justify-between border-2 border-[#22C55E] relative">
            <Badge variant="pro" className="absolute -top-3 right-6">
              Most Popular
            </Badge>

            <div>
              <h2 className="font-display text-xl font-bold text-[#111827]">
                Pro Monthly
              </h2>

              <p className="text-sm text-[#4B5563] mt-1">
                For serious podcasters
              </p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">
                  $4.99
                </span>
                <span className="text-sm text-[#4B5563]">/month</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                {[
                  'Unlimited bookings (fair-use)',
                  'Custom branding',
                  'Advanced guest forms',
                  'Booking approval',
                  'Email reminders',
                  'Booking analytics',
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#15803D]" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <Button
              className="w-full mt-8"
              disabled={!paddle || loadingPlan !== null}
              onClick={() => openCheckout('monthly')}
            >
              {loadingPlan === 'monthly'
                ? 'Opening Checkout...'
                : 'Subscribe Monthly'}
            </Button>
          </Card>

          <Card className="p-7 flex flex-col justify-between relative">
            <Badge variant="confirmed" className="absolute -top-3 right-6">
              Best Value
            </Badge>

            <div>
              <h2 className="font-display text-xl font-bold text-[#111827]">
                Pro Yearly
              </h2>

              <p className="text-sm text-[#4B5563] mt-1">
                Annual billing · Best value
              </p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-[#111827]">
                  $24.99
                </span>
                <span className="text-sm text-[#4B5563]">/year</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-[#4B5563]">
                {[
                  'All Pro features',
                  'Annual billing',
                  'Best value pricing',
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#15803D]" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <Button
              variant="secondary"
              className="w-full mt-8"
              disabled={!paddle || loadingPlan !== null}
              onClick={() => openCheckout('yearly')}
            >
              {loadingPlan === 'yearly'
                ? 'Opening Checkout...'
                : 'Choose Yearly'}
            </Button>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="p-6 border-b border-[#E2EFE6]">
            <h3 className="font-display text-xl font-bold text-[#111827]">
              Trial vs. Pro Comparison
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F6FBF7] border-b border-[#E2EFE6] text-xs font-semibold text-[#4B5563]">
                  <th className="py-3.5 px-6">Feature</th>
                  <th className="py-3.5 px-6">Trial</th>
                  <th className="py-3.5 px-6">Pro</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E2EFE6]">
                {comparison.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-3.5 px-6 font-medium text-[#111827]">
                      {row.feature}
                    </td>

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
