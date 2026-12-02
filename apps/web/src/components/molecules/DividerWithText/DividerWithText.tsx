// The lines are decorative; the text stays a plain paragraph so screen readers announce it
// (children of role="separator" are presentational and would be hidden from them).
export function DividerWithText({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-4 text-sm text-foreground">
      <span aria-hidden="true" className="h-px flex-1 bg-divider" />
      <p>{children}</p>
      <span aria-hidden="true" className="h-px flex-1 bg-divider" />
    </div>
  )
}
