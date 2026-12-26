import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MailCheck, ArrowLeft } from 'lucide-react'
import { PandaMascot } from '../components/PandaMascot'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useAuth } from '../contexts/AuthContext'

interface AuthPageProps {
  mode: 'signin' | 'signup' | 'forgot' | 'verify'
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate()
  const { signIn, signUp, resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (mode === 'forgot') {
      const { error } = await resetPassword(email)
      setLoading(false)
      if (error) {
        setError(error)
        return
      }
      setSubmitted(true)
      return
    }

    if (mode === 'signup') {
      if (password.length < 6) {
        setLoading(false)
        setError('Password must be at least 6 characters.')
        return
      }
      const { error } = await signUp(email, password, fullName)
      setLoading(false)
      if (error) {
        setError(error)
        return
      }
      navigate('/auth/verify')
      return
    }

    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) {
      setError(error)
      return
    }
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#F6FBF7] flex flex-col justify-center items-center p-4">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Podvanta
      </Link>

      <Card className="w-full max-w-md p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <PandaMascot variant="logo" className="w-12 h-12 mb-3" />
          {mode === 'signin' && (
            <>
              <h1 className="font-display text-2xl font-extrabold text-[#111827]">Welcome back</h1>
              <p className="text-sm text-[#4B5563] mt-1">Sign in to manage your bookings and schedule</p>
            </>
          )}
          {mode === 'signup' && (
            <>
              <h1 className="font-display text-2xl font-extrabold text-[#111827]">Create your account</h1>
              <p className="text-sm text-[#4B5563] mt-1">Start accepting bookings in minutes</p>
            </>
          )}
          {mode === 'forgot' && (
            <>
              <h1 className="font-display text-2xl font-extrabold text-[#111827]">Reset password</h1>
              <p className="text-sm text-[#4B5563] mt-1">We’ll send a reset link to your email</p>
            </>
          )}
          {mode === 'verify' && (
            <>
              <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3">
                <MailCheck className="w-6 h-6" />
              </div>
              <h1 className="font-display text-2xl font-extrabold text-[#111827]">Check your email</h1>
              <p className="text-sm text-[#4B5563] mt-2">
                We sent a verification link to your inbox. Click it to activate your Podvanta host account.
              </p>
            </>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
            {error}
          </div>
        )}

        {mode === 'verify' ? (
          <div className="space-y-3">
            <Link to="/dashboard" className="block">
              <Button className="w-full">Continue to Dashboard</Button>
            </Link>
            <Link to="/auth/signin" className="block">
              <Button variant="outline" className="w-full">Back to Sign In</Button>
            </Link>
          </div>
        ) : mode === 'forgot' && submitted ? (
          <div className="text-center space-y-4">
            <div className="p-4 rounded-xl bg-[#EBF9EE] text-sm text-[#15803D] font-medium">
              If an account exists for {email || 'your email'}, a reset link has been sent.
            </div>
            <Link to="/auth/signin" className="block">
              <Button variant="outline" className="w-full">Return to Sign In</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Surja Sarkar"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@podcast.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-[#111827]">Password</label>
                  {mode === 'signin' && (
                    <Link to="/auth/forgot-password" className="text-xs font-medium text-[#15803D] hover:underline">
                      Forgot password?
                    </Link>
                  )}
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>
            )}

            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign In'
                  : mode === 'signup'
                    ? 'Create Account'
                    : 'Send Reset Link'}
            </Button>
          </form>
        )}

        {mode !== 'verify' && (
          <div className="mt-6 text-center text-sm text-[#4B5563]">
            {mode === 'signin' ? (
              <>
                Don’t have an account?{' '}
                <Link to="/auth/signup" className="font-semibold text-[#15803D] hover:underline">
                  Get Started
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link to="/auth/signin" className="font-semibold text-[#15803D] hover:underline">
                  Sign In
                </Link>
              </>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
