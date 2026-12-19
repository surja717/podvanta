import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  Clock,
  UserCircle,
  Share2,
  Settings,
  Sparkles,
  HelpCircle,
  Bell,
  Menu,
  X,
  Check,
  LogOut,
} from 'lucide-react'
import { PandaMascot } from './PandaMascot'
import { cn } from '../lib/utils'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

interface DashboardLayoutProps {
  children: React.ReactNode
  title?: string
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Bookings', icon: CalendarDays, path: '/dashboard/bookings' },
  { label: 'Availability', icon: Clock, path: '/dashboard/availability' },
  { label: 'Profile', icon: UserCircle, path: '/dashboard/profile' },
  { label: 'Settings', icon: Settings, path: '/dashboard/settings' },
]

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [podcastSlug, setPodcastSlug] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function loadSlug() {
      if (!user) return
      const { data } = await supabase
        .from('podcasts')
        .select('slug')
        .eq('host_id', user.id)
        .limit(1)
        .maybeSingle()
      if (active) {
        setPodcastSlug(data?.slug ?? null)
      }
    }
    loadSlug()
    return () => {
      active = false
    }
  }, [user])

  const handleSignOut = async () => {
    await signOut()
    navigate('/auth/signin')
  }

  const handleCopyShareLink = () => {
    if (!podcastSlug) return
    const url = `${window.location.origin}/book/${podcastSlug}`
    navigator.clipboard?.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between py-6 px-4 bg-[#FAFDFB] border-r border-[#E2EFE6]">
      <div>
        <Link to="/" className="flex items-center gap-2.5 px-3 mb-8">
          <PandaMascot variant="logo" className="w-8 h-8" />
          <span className="font-display text-xl font-extrabold text-[#111827]">Podvanta</span>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#DCFCE7] text-[#15803D] font-semibold'
                    : 'text-[#4B5563] hover:bg-[#EBF9EE] hover:text-[#111827]'
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            )
          })}

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#4B5563] hover:bg-[#EBF9EE] hover:text-[#111827] transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#15803D]" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            {copied ? 'Link Copied!' : 'Share Page'}
          </button>
        </nav>
      </div>

      <div className="space-y-1 pt-6 border-t border-[#E2EFE6]">
        <Link
          to="/pricing"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#15803D] bg-[#EBF9EE] hover:bg-[#DCFCE7] transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          Upgrade to Pro
        </Link>
        <Link
          to="/#faq"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#4B5563] hover:bg-[#EBF9EE] hover:text-[#111827] transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
          Help & Support
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F6FBF7] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#4B5563] hover:bg-[#EBF9EE]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-[#E2EFE6] px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#4B5563] hover:bg-[#EBF9EE]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            {podcastSlug ? (
              <Link
                to={`/book/${podcastSlug}`}
                className="text-xs sm:text-sm font-medium text-[#15803D] bg-[#EBF9EE] hover:bg-[#DCFCE7] px-3 py-1.5 rounded-full transition-colors"
              >
                View Public Page →
              </Link>
            ) : (
              <Link
                to="/dashboard/profile"
                className="text-xs sm:text-sm font-medium text-[#4B5563] bg-[#F6FBF7] hover:bg-[#EBF9EE] px-3 py-1.5 rounded-full transition-colors"
              >
                Set Up Booking Page →
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className="p-2 rounded-full text-[#4B5563] hover:bg-[#EBF9EE] relative cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#22C55E]" />
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl border border-[#E2EFE6] shadow-lg p-4 z-50">
                <p className="font-display font-bold text-sm text-[#111827] mb-2">Notifications</p>
                <div className="space-y-2 text-xs text-[#4B5563]">
                  <div className="p-2.5 rounded-xl bg-[#F6FBF7] border border-[#E2EFE6]">
                    <p className="font-semibold text-[#111827]">New pending request</p>
                    <p className="mt-0.5">Sneha Roy requested Dec 12 · 6:30 PM</p>
                  </div>
                </div>
              </div>
            )}
            <Link
              to="/dashboard/profile"
              className="w-9 h-9 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] flex items-center justify-center overflow-hidden"
              title="Host Profile"
            >
              <PandaMascot variant="logo" className="w-7 h-7" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  )
}
