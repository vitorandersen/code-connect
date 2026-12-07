import { useId, useState } from 'react'
import type { Comment, CommentReply } from '../../../api/types'
import { Avatar } from '../../atoms/Avatar'
import { CommentForm } from '../CommentForm'

type CommentListProps = {
  comments: Comment[]
  isAuthenticated: boolean
  onComment: (body: string) => Promise<void>
  /** `parentId` may be a reply: the API attaches it to the top-level comment. */
  onReply: (parentId: string, body: string) => Promise<void>
}

type ReplyProps = {
  isAuthenticated: boolean
  replyingTo: string | null
  onStartReply: (id: string) => void
  onCancelReply: () => void
  onReply: (parentId: string, body: string) => Promise<void>
}

// The green focus ring is too faint on the gray panel, so this uses the dark one.
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-frame'

/** The gray "Comentários" panel: comments with their replies, and the boxes to write new ones. */
export function CommentList({ comments, isAuthenticated, onComment, onReply }: CommentListProps) {
  const headingId = useId()
  const [replyingTo, setReplyingTo] = useState<string | null>(null)

  const replyProps: ReplyProps = {
    isAuthenticated,
    replyingTo,
    onStartReply: setReplyingTo,
    onCancelReply: () => setReplyingTo(null),
    onReply: async (parentId, body) => {
      await onReply(parentId, body)
      setReplyingTo(null)
    },
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-6 bg-frame px-4 py-8 text-on-frame md:px-8">
      <h2 id={headingId} className="text-xl font-semibold">
        Comentários
      </h2>

      {isAuthenticated ? (
        <CommentForm label="Deixe seu comentário" submitLabel="Comentar" onSubmit={onComment} />
      ) : (
        <p className="text-sm">
          <a href="#/login" className={`rounded-sm font-semibold underline ${focusRing}`}>
            Entre
          </a>{' '}
          para comentar e responder.
        </p>
      )}

      {comments.length === 0 ? (
        <p className="text-sm">Nenhum comentário ainda.</p>
      ) : (
        <ul className="flex flex-col">
          {comments.map((comment) => (
            <li key={comment.id} className="border-on-frame not-first:mt-4 not-first:border-t not-first:pt-4">
              <CommentThread comment={comment} {...replyProps} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function CommentThread({ comment, ...replyProps }: { comment: Comment } & ReplyProps) {
  const repliesId = useId()
  const [showReplies, setShowReplies] = useState(true)
  const hasReplies = comment.replies.length > 0

  return (
    <div className="flex flex-col gap-2">
      <CommentEntry comment={comment} {...replyProps} />
      {hasReplies && (
        <>
          <button
            type="button"
            aria-expanded={showReplies}
            aria-controls={repliesId}
            onClick={() => setShowReplies((value) => !value)}
            className={`flex cursor-pointer items-center gap-2 self-start rounded-sm text-xs ${focusRing}`}
          >
            <span aria-hidden="true" className="h-px w-8 bg-on-frame" />
            {showReplies ? 'Ocultar respostas' : `Ver respostas (${comment.replies.length})`}
          </button>
          <ul id={repliesId} hidden={!showReplies} className="flex flex-col gap-4 pl-10">
            {comment.replies.map((reply) => (
              <li key={reply.id}>
                <CommentEntry comment={reply} {...replyProps} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function CommentEntry({
  comment,
  isAuthenticated,
  replyingTo,
  onStartReply,
  onCancelReply,
  onReply,
}: { comment: CommentReply } & ReplyProps) {
  const replying = replyingTo === comment.id

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-2">
        <Avatar name={comment.author.name} />
        <p className="flex-1 pt-1 text-sm">
          <span className="mr-2 font-semibold">@{comment.author.handle}</span>
          {comment.body}
        </p>
      </div>
      {isAuthenticated &&
        (replying ? (
          <CommentForm
            label={`Resposta para @${comment.author.handle}`}
            submitLabel="Responder"
            autoFocus
            onSubmit={(body) => onReply(comment.id, body)}
            onCancel={onCancelReply}
          />
        ) : (
          <button
            type="button"
            onClick={() => onStartReply(comment.id)}
            className={`cursor-pointer self-start rounded-sm text-sm font-semibold ${focusRing}`}
          >
            Responder <span className="sr-only">a @{comment.author.handle}</span>
          </button>
        ))}
    </div>
  )
}
