import * as React from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Check } from 'lucide-react'

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const checkboxId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex items-start gap-2 w-full">
        <div className="flex items-center h-5">
          <input
            id={checkboxId}
            type="checkbox"
            ref={ref}
            className={twMerge(
              clsx(
                'w-4 h-4 rounded border-border bg-background-secondary text-emerald-500',
                'focus:ring-2 focus:ring-emerald-500 focus:ring-offset-0 focus:ring-offset-background',
                'cursor-pointer transition-colors duration-200',
                'checked:bg-emerald-500 checked:border-emerald-500',
                error && 'border-red-500',
                className
              )
            )}
            {...props}
          />
        </div>
        {label && (
          <div className="flex flex-col gap-0.5">
            <label
              htmlFor={checkboxId}
              className="text-sm font-medium text-foreground cursor-pointer"
            >
              {label}
            </label>
            {error && (
              <p className="text-xs text-red-500">{error}</p>
            )}
          </div>
        )}
      </div>
    )
  }
)
Checkbox.displayName = 'Checkbox'

export { Checkbox }
