import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { PandaMascot } from '../components/PandaMascot'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export function AuthCallbackPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const err =
      params.get('error_description') ||
      hashParams.get('error_description') ||
      params.get('error') ||
      hashParams.get('error')

    if (err) {
      setErrorMsg(decodeURIComponent(err.replace(/\+/g, ' ')))
      return
    }

    if (!loading && user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, loading, navigate])

  useEffect(() => {
    if (errorMsg) return
    const timer = setTimeout(() => {
      if (!user) {
        setErrorMsg('Your login link may have expired or is invalid. Please request a new one.')
      }
    }, 6000)
    return () => clearTimeout(timer)
  }, [user, errorMsg])

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-[#F6FBF7] flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-4">
          <PandaMascot variant="logo" className="w-12 h-12 mx-auto" />
          <div className="inline-flex items-center gap-2 text-red-600 font-semibold text-sm">
            <AlertCircle className="w-4 h-4" />
            Authentication Error
          </div>
          <p className="text-sm text-[#4B5563]">{errorMsg}</p>
          <Link to="/auth/signin" className="block">
            <Button className="w-full">Back to Sign In</Button>
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F6FBF7] flex items-center justify-center p-4">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
        <p className="text-sm font-medium text-[#4B5563]">Completing sign in...</p>
      </div>
    </div>
  )
}
