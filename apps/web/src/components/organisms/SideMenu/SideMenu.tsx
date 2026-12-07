import { Button } from '../../atoms/Button'
import { Logo } from '../../atoms/Logo'
import { MainNav } from '../../molecules/MainNav'

type SideMenuProps = {
  isAuthenticated: boolean
  onSignOut: () => void
  current?: 'feed'
  className?: string
}

/** The desktop sidebar: logo, "Publicar" and the main menu. */
export function SideMenu({ isAuthenticated, onSignOut, current, className = '' }: SideMenuProps) {
  return (
    <aside
      aria-label="Barra lateral"
      className={`flex w-44 shrink-0 flex-col items-center gap-20 rounded-lg bg-surface px-4 py-10 ${className}`}
    >
      <a href="#/" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        <Logo />
      </a>
      <div className="flex w-full flex-col items-center gap-10">
        <PublishButton />
        <MainNav isAuthenticated={isAuthenticated} onSignOut={onSignOut} current={current} />
      </div>
    </aside>
  )
}

/** Publishing comes later: the button is there, announced as unavailable. */
export function PublishButton({ className = '' }: { className?: string }) {
  return (
    <Button variant="outline" aria-disabled="true" title="Em breve" className={className}>
      Publicar <span className="sr-only">(em breve)</span>
    </Button>
  )
}
