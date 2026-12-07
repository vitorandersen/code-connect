import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Icon } from '../../atoms/Icon'

type SearchBarProps = {
  /** Called with the trimmed text when the user presses Enter. */
  onAddTerm: (term: string) => void
}

/** The feed's search box: each submitted text becomes a search term. */
export function SearchBar({ onAddTerm }: SearchBarProps) {
  const id = useId()
  const [text, setText] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = text.trim()
    if (term) onAddTerm(term)
    setText('')
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex items-center gap-4 rounded-sm bg-surface px-4 py-2 text-subtle focus-within:outline-2 focus-within:outline-primary"
    >
      {/* The Figma shows only the magnifier; the label stays available to assistive tech. */}
      <label htmlFor={id} className="sr-only">
        Buscar posts
      </label>
      <Icon name="search" className="size-6 shrink-0 md:size-8" />
      <input
        id={id}
        type="search"
        autoComplete="off"
        enterKeyHint="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Digite o que você procura"
        className="min-w-0 flex-1 bg-transparent text-lg text-subtle md:text-xl placeholder:text-subtle focus:outline-none"
      />
    </form>
  )
}
