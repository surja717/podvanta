import { cn } from '../../lib/utils'

interface BadgeProps {
  variant?: 'confirmed' | 'pending' | 'cancelled' | 'pro' | 'neutral'
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
        variant === 'confirmed' && 'bg-[#DCFCE7] text-[#15803D]',
        variant === 'pending' && 'bg-amber-100 text-amber-800',
        variant === 'cancelled' && 'bg-red-100 text-red-700',
        variant === 'pro' && 'bg-[#15803D] text-white',
        variant === 'neutral' && 'bg-gray-100 text-gray-700',
        className
      )}
    >
      {children}
    </span>
  )
}
