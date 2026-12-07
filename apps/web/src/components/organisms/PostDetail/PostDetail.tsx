import { useState } from 'react'
import type { Post } from '../../../api/types'
import { IconStat } from '../../atoms/IconStat'
import { AuthorBadge } from '../../molecules/AuthorBadge'
import { PostThumbnail } from '../../molecules/PostThumbnail'

type PostDetailProps = {
  post: Post
  isAuthenticated: boolean
  onToggleLike: () => void
}

const statClass =
  'cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

/** The post page's card: image, title (the page's h1), description, stats and author. */
export function PostDetail({ post, isAuthenticated, onToggleLike }: PostDetailProps) {
  const [shareStatus, setShareStatus] = useState('')

  async function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      // Closing the share sheet rejects too; there is nothing to report then.
      await navigator.share({ title: post.title, url }).catch(() => undefined)
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareStatus('Link copiado!')
    } catch {
      setShareStatus('Não foi possível copiar o link.')
    }
  }

  return (
    <article className="flex flex-col">
      <PostThumbnail src={post.thumbnailUrl} size="detail" />
      <div className="flex flex-col gap-4 rounded-b-lg bg-surface p-4">
        <div className="flex flex-col gap-2 text-subtle">
          <h1 className="text-xl font-semibold">{post.title}</h1>
          <p className="text-sm">{post.body}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-muted">
            {isAuthenticated ? (
              <button
                type="button"
                aria-pressed={post.likedByMe}
                onClick={onToggleLike}
                className={`${statClass} ${post.likedByMe ? 'text-primary' : 'hover:text-foreground'}`}
              >
                <IconStat icon="code" count={post.likes} label="curtidas. Curtir" />
              </button>
            ) : (
              <a href="#/login" className={`${statClass} hover:text-foreground`}>
                <IconStat icon="code" count={post.likes} label="curtidas. Entre para curtir" />
              </a>
            )}
            <button type="button" onClick={handleShare} className={`${statClass} hover:text-foreground`}>
              <IconStat icon="share" label="Compartilhar" />
            </button>
            <IconStat icon="chat" count={post.comments} label="comentários" />
            <p role="status" className="text-sm text-primary">
              {shareStatus}
            </p>
          </div>
          <AuthorBadge author={post.author} />
        </div>
      </div>
    </article>
  )
}
