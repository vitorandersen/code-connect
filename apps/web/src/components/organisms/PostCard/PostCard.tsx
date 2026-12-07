import type { PostSummary } from '../../../api/types'
import { IconStat } from '../../atoms/IconStat'
import { AuthorBadge } from '../../molecules/AuthorBadge'
import { PostThumbnail } from '../../molecules/PostThumbnail'

/** A post in the feed. The whole card links to the post; its stats are read-only here. */
export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="relative flex w-full flex-col rounded-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-primary">
      <PostThumbnail src={post.thumbnailUrl} />
      <div className="flex flex-1 flex-col gap-4 rounded-b-lg bg-surface p-4">
        <div className="flex flex-col gap-2 text-subtle">
          <h2 className="text-lg font-semibold">
            {/* The link covers the card, so the whole card is clickable. */}
            <a href={`#/posts/${post.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {post.title}
            </a>
          </h2>
          <p className="line-clamp-3 text-sm">{post.body}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-muted">
            <IconStat icon="code" count={post.likes} label="curtidas" />
            {/* Sharing happens on the post page; here the icon only mirrors the Figma. */}
            <span aria-hidden="true">
              <IconStat icon="share" label="Compartilhar" />
            </span>
            <IconStat icon="chat" count={post.comments} label="comentários" />
          </div>
          <AuthorBadge author={post.author} />
        </div>
      </div>
    </article>
  )
}
