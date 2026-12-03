import type { ReactNode } from 'react'

type AppTemplateProps = {
  title: string
  children: ReactNode
}

/** Layout of the signed-in area: one page heading and a content card. */
export function AppTemplate({ title, children }: AppTemplateProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-4">
      {/* React 19 hoists <title> into <head>: each page gets its own tab title (WCAG 2.4.2). */}
      <title>{`${title} | CODE CONNECT`}</title>
      <div className="flex w-full max-w-160 flex-col gap-8 rounded-4xl bg-surface p-8 md:p-14">
        <h1 className="text-3xl font-semibold">{title}</h1>
        {children}
      </div>
    </main>
  )
}
