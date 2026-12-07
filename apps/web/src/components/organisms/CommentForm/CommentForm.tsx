import { useId, useState } from 'react'
import type { FormEvent } from 'react'

type CommentFormProps = {
  label: string
  submitLabel: string
  /** Rejects with an Error whose message is shown under the field. */
  onSubmit: (body: string) => Promise<void>
  onCancel?: () => void
  autoFocus?: boolean
}

// The green focus ring is too faint on the gray panel (2.9:1), so these use the dark one (4.8:1).
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-frame'

/** A comment or reply box, styled for the gray comments panel. */
export function CommentForm({ label, submitLabel, onSubmit, onCancel, autoFocus = false }: CommentFormProps) {
  const id = useId()
  const errorId = `${id}-error`
  const [body, setBody] = useState('')
  const [error, setError] = useState<string>()
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!body.trim()) {
      setError('Escreva algo antes de enviar.')
      return
    }
    setSubmitting(true)
    setError(undefined)
    try {
      await onSubmit(body.trim())
      setBody('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo deu errado. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        maxLength={1000}
        autoComplete="off"
        // A reply box opens on request, so moving focus into it is what the user expects.
        autoFocus={autoFocus}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`w-full resize-y rounded-sm border border-on-frame bg-chip p-2 text-sm text-on-chip ${focusRing} ${error ? 'border-2' : ''}`}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm font-semibold">
          {error}
        </p>
      )}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={submitting}
          className={`cursor-pointer rounded-sm bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface/85 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
        >
          {submitting ? 'Enviando…' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={`cursor-pointer rounded-sm px-2 text-sm font-semibold underline ${focusRing}`}
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
