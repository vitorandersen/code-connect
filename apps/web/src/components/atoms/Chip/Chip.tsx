import { Icon } from '../Icon'

type ChipProps = {
  label: string
  /** Renders a × button that removes the chip. */
  onRemove?: () => void
}

/** A tag-like label, e.g. a search term under the search bar. */
export function Chip({ label, onRemove }: ChipProps) {
  return (
    <span className="inline-flex items-center gap-2.5 rounded-sm bg-chip px-2 py-1 text-lg text-on-chip">
      {label}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remover "${label}"`}
          className="-m-1 cursor-pointer rounded-sm p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Icon name="close" className="size-4" />
        </button>
      )}
    </span>
  )
}
