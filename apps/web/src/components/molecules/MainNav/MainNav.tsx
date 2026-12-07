import { NavItem } from '../NavItem'

type MainNavProps = {
  isAuthenticated: boolean
  onSignOut: () => void
  /** Called after any item is chosen, e.g. to close the mobile menu. */
  onNavigate?: () => void
  /** The current page, if it has a menu item. */
  current?: 'feed'
  /** `column`: the desktop sidebar; `grid`: the opened mobile menu. */
  layout?: 'column' | 'grid'
}

const layouts = {
  column: 'flex flex-col items-center gap-10',
  grid: 'grid grid-cols-2 gap-4 sm:grid-cols-4',
}

/** The main menu items. The last one is "Sair" for a logged-in user and "Login" otherwise. */
export function MainNav({ isAuthenticated, onSignOut, onNavigate, current, layout = 'column' }: MainNavProps) {
  return (
    <nav aria-label="Menu principal" className="w-full">
      <ul className={layouts[layout]}>
        <li className="w-full">
          <NavItem icon="feed" label="Feed" href="#/" current={current === 'feed'} onClick={onNavigate} />
        </li>
        <li className="w-full">
          <NavItem icon="account-circle" label="Perfil" soon />
        </li>
        <li className="w-full">
          <NavItem icon="info" label="Sobre nós" soon />
        </li>
        <li className="w-full">
          {isAuthenticated ? (
            <NavItem
              icon="logout"
              label="Sair"
              onClick={() => {
                onSignOut()
                onNavigate?.()
              }}
            />
          ) : (
            <NavItem icon="login" label="Login" href="#/login" onClick={onNavigate} />
          )}
        </li>
      </ul>
    </nav>
  )
}
