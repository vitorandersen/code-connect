import { useId } from 'react'

/** The post's code, under a "Código:" heading. The block scrolls and can be focused to scroll with the keyboard. */
export function CodeBlock({ code }: { code: string }) {
  const headingId = useId()

  return (
    <section className="flex flex-col gap-2">
      <h2 id={headingId} className="text-xl font-semibold text-muted">
        Código:
      </h2>
      <pre
        tabIndex={0}
        role="region"
        aria-labelledby={headingId}
        className="max-h-96 overflow-auto rounded-lg bg-surface p-4 font-mono text-sm break-words whitespace-pre-wrap text-subtle drop-shadow-[0_8px_12px_rgb(0_0_0/0.24)] focus-visible:outline-2 focus-visible:outline-primary"
      >
        <code>{code}</code>
      </pre>
    </section>
  )
}
