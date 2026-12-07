import type { ButtonHTMLAttributes } from 'react'
import { Icon } from '../Icon'
import type { IconName } from '../Icon'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  iconRight?: IconName
  /** `outline`: the bordered "Publicar" button of the menu. */
  variant?: 'solid' | 'outline'
}

const variants = {
  solid: 'h-13 rounded-sm bg-primary px-6 text-lg font-semibold text-on-primary hover:bg-primary/85',
  outline: 'rounded-lg border border-primary px-4 py-3 text-xl text-primary hover:bg-primary/10',
}

export function Button({ iconRight, variant = 'solid', children, className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
      {iconRight && <Icon name={iconRight} className="size-4" />}
    </button>
  )
}
