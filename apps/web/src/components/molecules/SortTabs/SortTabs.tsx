import type { PostSort } from '../../../api/types'

const options: { value: PostSort; label: string }[] = [
  { value: '-createdAt', label: 'Recentes' },
  { value: '-likes', label: 'Populares' },
]

type SortTabsProps = {
  value: PostSort
  onChange: (sort: PostSort) => void
}

/** "Recentes" and "Populares": toggle buttons that pick the feed's order. */
export function SortTabs({ value, onChange }: SortTabsProps) {
  return (
    <div role="group" aria-label="Ordenar posts" className="flex justify-center gap-6">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer rounded-sm px-1 text-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              active ? 'font-semibold text-primary underline' : 'text-muted hover:text-foreground'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
