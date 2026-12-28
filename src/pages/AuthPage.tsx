import { useEffect, useState } from 'react'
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
  const { signIn, signUp, signInWithGoogle, signInWithMagicLink, resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [usePassword, setUsePassword] = useState(false)
  const [magicSent, setMagicSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const handleGoogleAuth = async () => {
    if (loading) return
    setError(null)
    setLoading(true)
    const { error } = await signInWithGoogle()
    if (error) {
      setLoading(false)
      setError(error)
    }
  }

  const handleMagicLink = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (loading || cooldown > 0) return
    const trimmed = email.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.')
      return
    }
    setError(null)
    setLoading(true)
    const { error } = await signInWithMagicLink(trimmed)
    setLoading(false)
    if (error) {
      setError(error)
      return
    }
    setMagicSent(true)
    setCooldown(60)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError(null)

    if (mode === 'forgot') {
      setLoading(true)
      const { error } = await resetPassword(email)
      setLoading(false)
      if (error) {
        setError(error)
        return
      }
      setSubmitted(true)
      return
    }

    if (!usePassword) {
      await handleMagicLink()
      return
    }

    setLoading(true)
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
        ) : magicSent && !usePassword ? (
          <div className="text-center space-y-4">
            <div className="p-4 rounded-xl bg-[#EBF9EE] border border-[#BBF7D0] text-sm text-[#15803D] font-medium">
              Check your inbox! We sent you a secure login link.
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={loading || cooldown > 0}
              onClick={() => handleMagicLink()}
            >
              {cooldown > 0 ? `Resend link in ${cooldown}s` : 'Resend Magic Link'}
            </Button>
            <button
              type="button"
              onClick={() => setMagicSent(false)}
              className="text-xs font-medium text-[#4B5563] hover:text-[#111827] cursor-pointer"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {mode !== 'forgot' && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-white"
                  disabled={loading}
                  onClick={handleGoogleAuth}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  Continue with Google
                </Button>

                <div className="relative my-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E2EFE6]" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-[#4B5563]">OR</span>
                  </div>
                </div>
              </>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {usePassword && mode === 'signup' && (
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
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              {(usePassword || mode === 'forgot') && mode !== 'forgot' && (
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
                  : mode === 'forgot'
                    ? 'Send Reset Link'
                    : !usePassword
                      ? 'Continue with Email'
                      : mode === 'signin'
                        ? 'Sign In'
                        : 'Create Account'}
              </Button>
            </form>

            {mode !== 'forgot' && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setUsePassword(!usePassword)
                    setError(null)
                  }}
                  className="text-xs font-medium text-[#4B5563] hover:text-[#15803D] cursor-pointer"
                >
                  {usePassword ? 'Use passwordless magic link instead' : 'Sign in with password instead'}
                </button>
              </div>
            )}
          </div>
        )}

        {mode !== 'verify' && (
          <div className="mt-6 space-y-3 text-center text-sm text-[#4B5563]">
            <div>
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
            <p className="text-[11px] text-[#6B7280]">
              By continuing, you agree to our{' '}
              <a href="/terms.html" className="underline hover:text-[#15803D]">Terms</a> and{' '}
              <a href="/privacy.html" className="underline hover:text-[#15803D]">Privacy Policy</a>.
            </p>
          </div>
        )}
      </Card>
    </div>
  )
}
