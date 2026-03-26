import * as React from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { ChevronDown } from 'lucide-react'

interface DropdownMenuProps {
  children: React.ReactNode
  className?: string
}

interface DropdownMenuTriggerProps {
  children: React.ReactNode
  asChild?: boolean
  className?: string
}

interface DropdownMenuContentProps {
  children: React.ReactNode
  align?: 'start' | 'center' | 'end'
  className?: string
}

interface DropdownMenuItemProps {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  danger?: boolean
  className?: string
}

interface DropdownMenuSeparatorProps {
  className?: string
}

const DropdownMenuContext = React.createContext<{
  open: boolean
  setOpen: (open: boolean) => void
} | null>(null)

function DropdownMenu({ children, className }: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className={clsx('relative inline-block', className)}>
        {children}
      </div>
    </DropdownMenuContext.Provider>
  )
}

function DropdownMenuTrigger({ children, className }: DropdownMenuTriggerProps) {
  const context = React.useContext(DropdownMenuContext)
  if (!context) throw new Error('DropdownMenuTrigger must be used within DropdownMenu')

  return (
    <button
      type="button"
      onClick={() => context.setOpen(!context.open)}
      className={clsx('flex items-center gap-1 cursor-pointer', className)}
    >
      {children}
    </button>
  )
}

function DropdownMenuContent({ children, align = 'end', className }: DropdownMenuContentProps) {
  const context = React.useContext(DropdownMenuContext)
  const contentRef = React.useRef<HTMLDivElement>(null)
  if (!context) throw new Error('DropdownMenuContent must be used within DropdownMenu')

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (context && contentRef.current && !contentRef.current.contains(event.target as Node)) {
        context.setOpen(false)
      }
    }
    if (context?.open) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [context])

  if (!context.open) return null

  return (
    <div
      ref={contentRef}
      className={clsx(
        'absolute z-50 mt-2 min-w-[180px] bg-card border border-border rounded-lg shadow-xl',
        'animate-in fade-in zoom-in-95 duration-150',
        align === 'start' && 'left-0',
        align === 'center' && 'left-1/2 -translate-x-1/2',
        align === 'end' && 'right-0',
        className
      )}
    >
      <div className="p-1">{children}</div>
    </div>
  )
}

function DropdownMenuItem({ children, onClick, disabled, danger, className }: DropdownMenuItemProps) {
  const context = React.useContext(DropdownMenuContext)
  if (!context) throw new Error('DropdownMenuItem must be used within DropdownMenu')

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        onClick?.()
        context.setOpen(false)
      }}
      className={clsx(
        'w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors cursor-pointer',
        'focus:outline-none focus:bg-background-secondary',
        danger
          ? 'text-red-400 hover:text-red-300 hover:bg-red-500/10'
          : 'text-foreground hover:bg-background-secondary',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {children}
    </button>
  )
}

function DropdownMenuSeparator({ className }: DropdownMenuSeparatorProps) {
  return <div className={clsx('my-1 h-px bg-border', className)} />
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
}
