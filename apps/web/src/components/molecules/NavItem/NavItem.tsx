import { Icon } from '../../atoms/Icon'
import type { IconName } from '../../atoms/Icon'

type NavItemProps = {
  icon: IconName
  label: string
  /** A link when set; otherwise a button calling `onClick`. */
  href?: string
  onClick?: () => void
  /** The page being shown. */
  current?: boolean
  /** A feature that doesn't exist yet: focusable, announced as unavailable. */
  soon?: boolean
}

/** An item of the main menu: an icon over its label. */
export function NavItem({ icon, label, href, onClick, current = false, soon = false }: NavItemProps) {
  const className = `flex w-full flex-col items-center justify-center gap-2 rounded-lg px-4 py-2 text-center text-xl focus-visible:outline-2 focus-visible:outline-primary ${
    current ? 'text-foreground' : 'text-muted'
  } ${soon ? 'cursor-not-allowed' : 'cursor-pointer hover:text-foreground'}`
  const content = (
    <>
      <Icon name={icon} className="size-8" />
      <span>
        {label}
        {soon && (
          <>
            {' '}
            <span className="sr-only">(em breve)</span>
          </>
        )}
      </span>
    </>
  )

  if (href && !soon) {
    return (
      <a href={href} onClick={onClick} aria-current={current ? 'page' : undefined} className={className}>
        {content}
      </a>
    )
  }
  return (
    <button
      type="button"
      onClick={soon ? undefined : onClick}
      aria-disabled={soon || undefined}
      title={soon ? 'Em breve' : undefined}
      className={className}
    >
      {content}
    </button>
  )
}
