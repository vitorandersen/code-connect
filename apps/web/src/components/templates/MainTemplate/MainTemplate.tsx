import type { ReactNode } from 'react'
import { MobileHeader } from '../../organisms/MobileHeader'
import { SideMenu } from '../../organisms/SideMenu'

type MainTemplateProps = {
  /** Tab title; the page renders its own h1. */
  title: string
  isAuthenticated: boolean
  onSignOut: () => void
  /** The page's main-menu item, if it has one. */
  current?: 'feed'
  children: ReactNode
}

/** Layout of the app's pages: the sidebar on desktop, a header with a menu button below that. */
export function MainTemplate({ title, isAuthenticated, onSignOut, current, children }: MainTemplateProps) {
  const menu = { isAuthenticated, onSignOut, current }

  return (
    <div className="mx-auto flex min-h-screen max-w-300 gap-6 px-4 py-6 md:px-6 lg:py-14">
      {/* React 19 hoists <title> into <head>: each page gets its own tab title (WCAG 2.4.2). */}
      <title>{`${title} | CODE CONNECT`}</title>
      <SideMenu {...menu} className="sticky top-14 hidden self-start lg:flex" />
      <div className="flex min-w-0 flex-1 flex-col gap-10">
        <MobileHeader {...menu} className="lg:hidden" />
        <main className="flex flex-col gap-10 lg:gap-14">{children}</main>
      </div>
    </div>
  )
}
