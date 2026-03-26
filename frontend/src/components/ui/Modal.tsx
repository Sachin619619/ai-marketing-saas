'use client'

import * as React from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  className?: string
  showClose?: boolean
}

function Modal({ open, onClose, children, className, showClose = true }: ModalProps) {
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Content */}
      <div
        className={twMerge(
          clsx(
            'relative z-10 w-full max-w-lg mx-4 bg-card border border-border rounded-xl shadow-2xl',
            'animate-in fade-in zoom-in-95 duration-200',
            className
          )
        )}
        role="dialog"
        aria-modal="true"
      >
        {showClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-foreground-subtle hover:text-foreground transition-colors p-1 rounded-lg hover:bg-background-secondary"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        {children}
      </div>
    </div>
  )
}

function ModalHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(clsx('p-6 pb-0', className))}
      {...props}
    />
  )
}

function ModalTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={twMerge(clsx('text-lg font-semibold text-foreground', className))}
      {...props}
    />
  )
}

function ModalDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={twMerge(clsx('text-sm text-foreground-muted mt-1', className))}
      {...props}
    />
  )
}

function ModalContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(clsx('p-6', className))}
      {...props}
    />
  )
}

function ModalFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(clsx('p-6 pt-0 flex items-center justify-end gap-3', className))}
      {...props}
    />
  )
}

export { Modal, ModalHeader, ModalTitle, ModalDescription, ModalContent, ModalFooter }
