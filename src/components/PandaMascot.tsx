import { cn } from '../lib/utils'

interface PandaMascotProps {
  variant?: 'logo' | 'hero' | 'avatar' | 'sign' | 'celebrate'
  className?: string
}

export function PandaMascot({ variant = 'logo', className }: PandaMascotProps) {
  if (variant === 'logo') {
    return (
      <svg viewBox="0 0 64 64" className={cn('w-9 h-9', className)} fill="none" aria-hidden="true">
        <circle cx="32" cy="34" r="24" fill="#FFFFFF" stroke="#111827" strokeWidth="3" />
        {/* Ears */}
        <circle cx="15" cy="17" r="7.5" fill="#111827" />
        <circle cx="49" cy="17" r="7.5" fill="#111827" />
        {/* Headphones band */}
        <path d="M10 31C10 17 20 8 32 8C44 8 54 17 54 31" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
        {/* Headphone cups */}
        <rect x="5" y="26" width="8" height="14" rx="4" fill="#22C55E" stroke="#111827" strokeWidth="2.5" />
        <rect x="51" y="26" width="8" height="14" rx="4" fill="#22C55E" stroke="#111827" strokeWidth="2.5" />
        {/* Eye patches */}
        <ellipse cx="23.5" cy="33" rx="5.5" ry="6.5" transform="rotate(-12 23.5 33)" fill="#111827" />
        <ellipse cx="40.5" cy="33" rx="5.5" ry="6.5" transform="rotate(12 40.5 33)" fill="#111827" />
        {/* Eyes */}
        <circle cx="24" cy="32" r="2" fill="#FFFFFF" />
        <circle cx="40" cy="32" r="2" fill="#FFFFFF" />
        {/* Nose & Smile */}
        <ellipse cx="32" cy="39.5" rx="3" ry="2" fill="#111827" />
        <path d="M28.5 43C30 45 34 45 35.5 43" stroke="#111827" strokeWidth="2.2" strokeLinecap="round" />
        {/* Cheeks */}
        <circle cx="18" cy="40" r="2.5" fill="#FDA4AF" opacity="0.7" />
        <circle cx="46" cy="40" r="2.5" fill="#FDA4AF" opacity="0.7" />
      </svg>
    )
  }

  if (variant === 'avatar') {
    return (
      <div className={cn('rounded-full bg-[#DCFCE7] p-2 flex items-center justify-center border border-[#BBF7D0]', className)}>
        <PandaMascot variant="logo" className="w-full h-full" />
      </div>
    )
  }

  if (variant === 'sign') {
    return (
      <svg viewBox="0 0 220 200" className={cn('w-48 h-44', className)} fill="none" aria-hidden="true">
        <circle cx="110" cy="110" r="82" fill="#EBF9EE" />
        {/* Body */}
        <ellipse cx="110" cy="148" rx="44" ry="34" fill="#111827" />
        <ellipse cx="110" cy="148" rx="28" ry="24" fill="#FFFFFF" />
        {/* Head */}
        <circle cx="110" cy="84" r="40" fill="#FFFFFF" stroke="#111827" strokeWidth="4" />
        <circle cx="78" cy="54" r="12" fill="#111827" />
        <circle cx="142" cy="54" r="12" fill="#111827" />
        {/* Headphones */}
        <path d="M68 80C68 54 86 38 110 38C134 38 152 54 152 80" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
        <rect x="61" y="72" width="12" height="22" rx="6" fill="#22C55E" stroke="#111827" strokeWidth="3" />
        <rect x="147" y="72" width="12" height="22" rx="6" fill="#22C55E" stroke="#111827" strokeWidth="3" />
        {/* Eyes */}
        <ellipse cx="95" cy="82" rx="9" ry="11" transform="rotate(-10 95 82)" fill="#111827" />
        <ellipse cx="125" cy="82" rx="9" ry="11" transform="rotate(10 125 82)" fill="#111827" />
        <circle cx="96" cy="80" r="3.2" fill="#FFFFFF" />
        <circle cx="124" cy="80" r="3.2" fill="#FFFFFF" />
        <ellipse cx="110" cy="93" rx="4.5" ry="3" fill="#111827" />
        <path d="M104 99C107 102 113 102 116 99" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="83" cy="94" r="4" fill="#FDA4AF" opacity="0.7" />
        <circle cx="137" cy="94" r="4" fill="#FDA4AF" opacity="0.7" />
        {/* Sign */}
        <rect x="64" y="128" width="92" height="44" rx="10" fill="#FEF3C7" stroke="#111827" strokeWidth="3" />
        <text x="110" y="148" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
          See you
        </text>
        <text x="110" y="164" textAnchor="middle" fill="#15803D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
          soon!
        </text>
      </svg>
    )
  }

  if (variant === 'celebrate') {
    return (
      <svg viewBox="0 0 180 160" className={cn('w-40 h-36', className)} fill="none" aria-hidden="true">
        <circle cx="90" cy="86" r="64" fill="#EBF9EE" />
        {/* Confetti */}
        <circle cx="32" cy="40" r="4" fill="#22C55E" />
        <circle cx="148" cy="44" r="4" fill="#FBBF24" />
        <rect x="44" y="24" width="7" height="7" rx="2" transform="rotate(20 44 24)" fill="#F472B6" />
        <rect x="134" y="26" width="7" height="7" rx="2" transform="rotate(-15 134 26)" fill="#38BDF8" />
        {/* Head */}
        <circle cx="90" cy="88" r="40" fill="#FFFFFF" stroke="#111827" strokeWidth="4" />
        <circle cx="58" cy="58" r="12" fill="#111827" />
        <circle cx="122" cy="58" r="12" fill="#111827" />
        <path d="M48 84C48 58 66 42 90 42C114 42 132 58 132 84" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
        <rect x="41" y="76" width="12" height="22" rx="6" fill="#22C55E" stroke="#111827" strokeWidth="3" />
        <rect x="127" y="76" width="12" height="22" rx="6" fill="#22C55E" stroke="#111827" strokeWidth="3" />
        <ellipse cx="75" cy="86" rx="9" ry="11" transform="rotate(-10 75 86)" fill="#111827" />
        <ellipse cx="105" cy="86" rx="9" ry="11" transform="rotate(10 105 86)" fill="#111827" />
        <circle cx="76" cy="84" r="3" fill="#FFFFFF" />
        <circle cx="104" cy="84" r="3" fill="#FFFFFF" />
        <ellipse cx="90" cy="97" rx="4.5" ry="3" fill="#111827" />
        <path d="M82 103C86 108 94 108 98 103" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
        <circle cx="64" cy="98" r="4" fill="#FDA4AF" opacity="0.7" />
        <circle cx="116" cy="98" r="4" fill="#FDA4AF" opacity="0.7" />
      </svg>
    )
  }

  // Hero panda with microphone and bamboo
  return (
    <svg viewBox="0 0 320 290" className={cn('w-full max-w-[340px] h-auto', className)} fill="none" aria-hidden="true">
      {/* Soft mint backdrop */}
      <ellipse cx="165" cy="160" rx="130" ry="110" fill="#EBF9EE" />
      {/* Left Bamboo Stalk */}
      <rect x="34" y="68" width="12" height="186" rx="6" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
      <line x1="34" y1="115" x2="46" y2="115" stroke="#15803D" strokeWidth="2.5" />
      <line x1="34" y1="168" x2="46" y2="168" stroke="#15803D" strokeWidth="2.5" />
      <line x1="34" y1="215" x2="46" y2="215" stroke="#15803D" strokeWidth="2.5" />
      <ellipse cx="22" cy="96" rx="14" ry="6" transform="rotate(-28 22 96)" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
      <ellipse cx="58" cy="138" rx="14" ry="6" transform="rotate(25 58 138)" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
      {/* Right Bamboo Stalk */}
      <rect x="274" y="84" width="12" height="170" rx="6" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
      <line x1="274" y1="132" x2="286" y2="132" stroke="#15803D" strokeWidth="2.5" />
      <line x1="274" y1="184" x2="286" y2="184" stroke="#15803D" strokeWidth="2.5" />
      <ellipse cx="298" cy="110" rx="14" ry="6" transform="rotate(28 298 110)" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
      <ellipse cx="262" cy="156" rx="14" ry="6" transform="rotate(-25 262 156)" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
      <circle cx="62" cy="70" r="6" fill="#86EFAC" />
      <circle cx="262" cy="68" r="7" fill="#BBF7D0" />

      {/* Body */}
      <ellipse cx="160" cy="215" rx="68" ry="52" fill="#111827" />
      <ellipse cx="160" cy="218" rx="44" ry="38" fill="#FFFFFF" />

      {/* Waving arm */}
      <ellipse cx="92" cy="176" rx="18" ry="30" transform="rotate(-38 92 176)" fill="#111827" />
      <circle cx="76" cy="154" r="13" fill="#111827" />

      {/* Right arm */}
      <ellipse cx="222" cy="198" rx="18" ry="28" transform="rotate(24 222 198)" fill="#111827" />

      {/* Ears */}
      <circle cx="112" cy="74" r="20" fill="#111827" />
      <circle cx="208" cy="74" r="20" fill="#111827" />

      {/* Head */}
      <circle cx="160" cy="122" r="62" fill="#FFFFFF" stroke="#111827" strokeWidth="5" />

      {/* Headphones */}
      <path d="M94 116C94 74 122 48 160 48C198 48 226 74 226 116" stroke="#15803D" strokeWidth="9" strokeLinecap="round" />
      <rect x="82" y="102" width="18" height="34" rx="9" fill="#22C55E" stroke="#111827" strokeWidth="4" />
      <rect x="220" y="102" width="18" height="34" rx="9" fill="#22C55E" stroke="#111827" strokeWidth="4" />

      {/* Eye patches */}
      <ellipse cx="136" cy="120" rx="14" ry="17" transform="rotate(-12 136 120)" fill="#111827" />
      <ellipse cx="184" cy="120" rx="14" ry="17" transform="rotate(12 184 120)" fill="#111827" />
      <circle cx="138" cy="116" r="5" fill="#FFFFFF" />
      <circle cx="182" cy="116" r="5" fill="#FFFFFF" />

      {/* Nose & Smile */}
      <ellipse cx="160" cy="136" rx="7" ry="4.5" fill="#111827" />
      <path d="M150 146C155 152 165 152 170 146" stroke="#111827" strokeWidth="4" strokeLinecap="round" />

      {/* Cheeks */}
      <circle cx="118" cy="138" r="6.5" fill="#FDA4AF" opacity="0.75" />
      <circle cx="202" cy="138" r="6.5" fill="#FDA4AF" opacity="0.75" />

      {/* Podcast Microphone */}
      <rect x="148" y="182" width="24" height="38" rx="12" fill="#6B7280" stroke="#111827" strokeWidth="3.5" />
      <line x1="152" y1="194" x2="168" y2="194" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="152" y1="202" x2="168" y2="202" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M140 206C140 220 150 228 160 228C170 228 180 220 180 206" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="160" y1="228" x2="160" y2="248" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
      <line x1="144" y1="248" x2="176" y2="248" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
