/** A round avatar with the person's initials (users have no photo yet). Decorative: the name is shown next to it. */
export function Avatar({ name, className = '' }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-chip text-xs font-semibold text-on-chip ${className}`}
    >
      {initials}
    </span>
  )
}
