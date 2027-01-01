import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { PandaMascot } from './PandaMascot'

export function Footer() {
  return (
    <footer className="bg-white border-t border-[#E5EDE7] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <PandaMascot variant="logo" className="w-8 h-8" />
              <span className="font-display text-xl font-extrabold text-[#111827]">
                Podvanta
              </span>
            </Link>
            <p className="text-sm text-[#4B5563] max-w-sm leading-relaxed">
              Turn Podcasts Into Views. Performance-based clipping campaign management for
              podcasters across YouTube Shorts, Instagram Reels, and TikTok.
            </p>
            <a
              href="mailto:surjasarkar304@gmail.com"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#15803D] hover:underline pt-1"
            >
              <Mail className="w-4 h-4" />
              surjasarkar304@gmail.com
            </a>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Platform
            </p>
            <ul className="space-y-2 text-sm text-[#4B5563]">
              <li>
                <Link to="/for-podcasters" className="hover:text-[#15803D] transition-colors">
                  For Podcasters
                </Link>
              </li>
              <li>
                <Link to="/for-clippers" className="hover:text-[#15803D] transition-colors">
                  For Clippers
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#15803D] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-[#15803D] transition-colors">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Company
            </p>
            <ul className="space-y-2 text-sm text-[#4B5563]">
              <li>
                <Link to="/about" className="hover:text-[#15803D] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#15803D] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="hover:text-[#15803D] transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Legal
            </p>
            <ul className="space-y-2 text-sm text-[#4B5563]">
              <li>
                <a href="/privacy.html" className="hover:text-[#15803D] transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms.html" className="hover:text-[#15803D] transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="/refund.html" className="hover:text-[#15803D] transition-colors">
                  Refund Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5EDE7] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B7280]">
          <p>© {new Date().getFullYear()} Podvanta. All rights reserved.</p>
          <p>Clipping Campaign Management Agency</p>
        </div>
      </div>
    </footer>
  )
}
