import { type ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variant === 'primary' &&
          'bg-[#15803D] text-white hover:bg-[#166534] shadow-sm shadow-[#15803D]/20',
        variant === 'secondary' &&
          'bg-[#EBF9EE] text-[#15803D] hover:bg-[#DCFCE7] border border-[#BBF7D0]',
        variant === 'outline' &&
          'bg-white text-[#111827] hover:bg-[#F6FBF7] border border-[#E2EFE6] shadow-xs',
        variant === 'ghost' && 'text-[#4B5563] hover:text-[#111827] hover:bg-[#EBF9EE]/70',
        variant === 'danger' && 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200',
        size === 'sm' && 'text-xs px-3 py-1.5 rounded-lg',
        size === 'md' && 'text-sm px-4 py-2.5',
        size === 'lg' && 'text-base px-6 py-3',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
