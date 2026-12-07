import type { Author } from '../../../api/types'
import { Avatar } from '../../atoms/Avatar'

/** Avatar and @handle of a post's author. */
export function AuthorBadge({ author }: { author: Author }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold text-muted">
      <Avatar name={author.name} />
      <span>
        <span className="sr-only">Publicado por </span>@{author.handle}
      </span>
    </span>
  )
}
