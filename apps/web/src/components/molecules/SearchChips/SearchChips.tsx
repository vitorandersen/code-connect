import { Chip } from '../../atoms/Chip'

type SearchChipsProps = {
  terms: string[]
  onRemove: (term: string) => void
  onClear: () => void
}

/** The active search terms, each removable, plus "Limpar tudo". Renders nothing without terms. */
export function SearchChips({ terms, onRemove, onClear }: SearchChipsProps) {
  if (terms.length === 0) return null

  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
      <ul aria-label="Termos da busca" className="flex flex-wrap gap-4 sm:gap-6">
        {terms.map((term) => (
          <li key={term}>
            <Chip label={term} onRemove={() => onRemove(term)} />
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onClear}
        className="shrink-0 cursor-pointer rounded-sm text-lg text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Limpar tudo
      </button>
    </div>
  )
}
