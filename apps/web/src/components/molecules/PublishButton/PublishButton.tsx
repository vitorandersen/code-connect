import { Button } from '../../atoms/Button'

/** "Publicar" from the menu. Publishing comes later: the button is there, announced as unavailable. */
export function PublishButton({ className = '' }: { className?: string }) {
  return (
    <Button variant="outline" aria-disabled="true" title="Em breve" className={className}>
      Publicar <span className="sr-only">(em breve)</span>
    </Button>
  )
}
