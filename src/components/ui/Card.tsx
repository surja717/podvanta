import { type HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-[#E2EFE6] shadow-[0_4px_20px_-4px_rgba(21,128,61,0.06)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
