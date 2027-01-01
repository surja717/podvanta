import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { PandaMascot } from './PandaMascot'
import { Button } from './ui/Button'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'For Podcasters', href: '/for-podcasters' },
  { label: 'For Clippers', href: '/for-clippers' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5EDE7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <PandaMascot
            variant="logo"
            className="w-8 h-8 transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-display text-xl font-extrabold tracking-tight text-[#111827]">
            Podvanta
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const active = location.pathname === link.href
            return (
              <Link
                key={link.href}
                to={link.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? 'text-[#15803D] font-semibold'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link to="/for-clippers#apply-form">
            <Button variant="ghost" size="sm" className="px-3.5 py-2 text-[#374151]">
              Become a Clipper
            </Button>
          </Link>
          <Link to="/for-podcasters#campaign-form">
            <Button size="sm" className="rounded-full px-5 py-2">
              Start a Campaign
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="lg:hidden p-2 rounded-xl text-[#4B5563] hover:bg-[#EBF9EE] hover:text-[#111827] cursor-pointer"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5EDE7] px-4 py-4 space-y-2 shadow-sm">
          {navLinks.map((link) => {
            const active = location.pathname === link.href
            return (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block py-2 px-3 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-[#EBF9EE] text-[#15803D] font-semibold'
                    : 'text-[#4B5563] hover:bg-[#F6FBF7] hover:text-[#111827]'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
          <div className="pt-3 flex flex-col gap-2 border-t border-[#E5EDE7]">
            <Link to="/for-clippers#apply-form" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="w-full rounded-full">
                Become a Clipper
              </Button>
            </Link>
            <Link to="/for-podcasters#campaign-form" onClick={() => setMobileOpen(false)}>
              <Button className="w-full rounded-full">Start a Campaign</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
