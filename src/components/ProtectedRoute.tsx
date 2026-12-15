
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const {
    user,
    loading,
    subscriptionLoading,
    hasWorkspaceAccess,
  } = useAuth()

  const location = useLocation()

  if (loading || (user && subscriptionLoading)) {
    return (
      <div className="min-h-screen bg-[#F6FBF7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-[#4B5563]">
            Loading your workspace...
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />
  }

  if (!hasWorkspaceAccess) {
    return <Navigate to="/pricing" replace />
  }

  return <>{children}</>
}
