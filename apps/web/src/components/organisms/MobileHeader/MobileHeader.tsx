import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '../../atoms/Icon'
import { Logo } from '../../atoms/Logo'
import { MainNav } from '../../molecules/MainNav'
import { PublishButton } from '../../molecules/PublishButton'

type MobileHeaderProps = {
  isAuthenticated: boolean
  onSignOut: () => void
  current?: 'feed'
  className?: string
}

/** The header below desktop size: logo, "Publicar" and a ☰ button that opens the main menu. */
export function MobileHeader({ isAuthenticated, onSignOut, current, className = '' }: MobileHeaderProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className={`flex flex-col gap-4 ${className}`}>
      <div className="flex items-center justify-between gap-4">
        <a href="#/" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
          <Logo />
        </a>
        <div className="flex items-center gap-2">
          <PublishButton className="w-auto" />
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-12 cursor-pointer items-center justify-center rounded-lg text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Icon name={open ? 'close' : 'menu'} className="size-8" />
            <span className="sr-only">{open ? 'Fechar menu' : 'Abrir menu'}</span>
          </button>
        </div>
      </div>
      <div id={menuId} hidden={!open} className="rounded-lg bg-surface px-4 py-6">
        {open && (
          <MainNav
            layout="grid"
            isAuthenticated={isAuthenticated}
            onSignOut={onSignOut}
            onNavigate={() => setOpen(false)}
            current={current}
          />
        )}
      </div>
    </header>
  )
}
