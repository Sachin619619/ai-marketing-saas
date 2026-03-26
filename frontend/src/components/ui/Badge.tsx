import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-background-tertiary text-foreground',
        secondary: 'bg-background-tertiary text-foreground',
        danger: 'bg-red-500/20 text-red-400 border border-red-500/30',
        emerald: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
        red: 'bg-red-500/20 text-red-400 border border-red-500/30',
        amber: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
        yellow: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
        blue: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
        purple: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
        cyan: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30',
        outline: 'border border-border text-foreground-muted',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={twMerge(clsx(badgeVariants({ variant }), className))} {...props} />
  )
}

export { Badge, badgeVariants }
