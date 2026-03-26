import * as React from 'react'
import { clsx } from 'clsx'

interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function stringToColor(str: string): string {
  const colors = [
    'bg-emerald-500',
    'bg-blue-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-amber-500',
    'bg-cyan-500',
    'bg-teal-500',
    'bg-orange-500',
  ]
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

export function Avatar({ src, alt, name = '', size = 'md', className }: AvatarProps) {
  const [imageError, setImageError] = React.useState(false)

  if (src && !imageError) {
    return (
      <img
        src={src}
        alt={alt || name}
        onError={() => setImageError(true)}
        className={clsx(
          'rounded-full object-cover ring-2 ring-background',
          sizeClasses[size],
          className
        )}
      />
    )
  }

  return (
    <div
      className={clsx(
        'rounded-full flex items-center justify-center font-medium text-white ring-2 ring-background',
        sizeClasses[size],
        stringToColor(name || 'U'),
        className
      )}
      title={name}
    >
      {getInitials(name || 'U')}
    </div>
  )
}

export default Avatar
