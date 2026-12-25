import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { type Session, type User } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

interface Subscription {
  status: string
  environment?: string
  trial_ends_at: string | null
  current_period_end: string | null
}

interface AuthContextValue {
  user: User | null
  session: Session | null
  loading: boolean
  subscriptionLoading: boolean
  hasWorkspaceAccess: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: string | null }>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [subscriptionLoading, setSubscriptionLoading] = useState(true)
  const [subscription, setSubscription] = useState<Subscription | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      setSubscriptionLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => authSubscription.unsubscribe()
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadSubscription() {
      if (!user) {
        setSubscription(null)
        setSubscriptionLoading(false)
        return
      }

      setSubscriptionLoading(true)

      const { data, error } = await supabase
        .from('subscriptions')
        .select('status, environment, trial_ends_at, current_period_end')
        .eq('user_id', user.id)
        .maybeSingle()

      if (cancelled) return

      if (error) {
        console.error('Failed to load subscription:', error.message)
        setSubscription(null)
      } else {
        setSubscription(data)
      }

      setSubscriptionLoading(false)
    }

    loadSubscription()

    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id || !user.email) return
    const storageKey = `podvanta_klibon_signup_${user.id}`
    try {
      if (localStorage.getItem(storageKey)) return
      if (typeof window.Klibon?.signup === 'function') {
        window.Klibon.signup(user.email)
        localStorage.setItem(storageKey, '1')
      }
    } catch {
      // Ignore storage or third-party script errors
    }
  }, [user?.id, user?.email])

  const now = Date.now()
  const appPaddleEnv =
    import.meta.env.VITE_PADDLE_ENV === 'sandbox' ? 'sandbox' : 'production'

  const trialIsValid =
    subscription?.status === 'trialing' &&
    !!subscription.trial_ends_at &&
    new Date(subscription.trial_ends_at).getTime() > now

  const envMatches =
    !subscription?.environment ||
    appPaddleEnv === 'sandbox' ||
    subscription.environment === 'production'

  const paidIsValid =
    envMatches &&
    (subscription?.status === 'active' || subscription?.status === 'canceled') &&
    !!subscription.current_period_end &&
    new Date(subscription.current_period_end).getTime() > now

  const hasWorkspaceAccess = trialIsValid || paidIsValid

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.' }
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error ? error.message : null }
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.' }
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })

    return { error: error ? error.message : null }
  }

  const signOut = async () => {
    if (!isSupabaseConfigured) return
    await supabase.auth.signOut()
  }

  const resetPassword = async (email: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.' }
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/signin`,
    })

    return { error: error ? error.message : null }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        subscriptionLoading,
        hasWorkspaceAccess,
        signIn,
        signUp,
        signOut,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)

  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return ctx
}
