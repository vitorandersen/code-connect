import { useCallback, useEffect, useRef, useState } from 'react'
import { signOut } from '../../../api/auth'
import { getErrorMessage } from '../../../api/errors'
import { createComment, getPost, likePost, listComments, unlikePost } from '../../../api/posts'
import { isAuthenticated } from '../../../api/tokenStorage'
import type { Comment, Post } from '../../../api/types'
import { CodeBlock } from '../../organisms/CodeBlock'
import { CommentList } from '../../organisms/CommentList'
import { PostDetail } from '../../organisms/PostDetail'
import { MainTemplate } from '../../templates/MainTemplate'

// The API caps a page at 50 top-level comments, which is plenty for now.
const COMMENTS_LIMIT = 50

/** A post with its code and comments. Anyone can read it; liking and commenting need a login. */
export function PostPage({ id }: { id: string }) {
  const [authenticated, setAuthenticated] = useState(isAuthenticated)
  const [post, setPost] = useState<Post>()
  const [comments, setComments] = useState<Comment[]>([])
  const [error, setError] = useState<string>()
  const [likeError, setLikeError] = useState<string>()
  // One like request at a time: a PUT and a DELETE racing could leave the server out of step.
  const liking = useRef(false)

  const loadComments = useCallback(async () => {
    const page = await listComments(id, { limit: COMMENTS_LIMIT })
    setComments(page.items)
  }, [id])

  useEffect(() => {
    // App remounts this page for each id (key), so there is no previous post to clear.
    let active = true
    Promise.all([getPost(id), listComments(id, { limit: COMMENTS_LIMIT })])
      .then(([loaded, page]) => {
        if (!active) return
        setPost(loaded)
        setComments(page.items)
      })
      .catch((err: unknown) => active && setError(getErrorMessage(err, { 404: 'Este post não existe ou foi removido.' })))
    return () => {
      active = false
    }
  }, [id])

  // Optimistic: the like shows at once and is rolled back if the API refuses it.
  async function toggleLike() {
    if (!post || liking.current) return
    liking.current = true
    const before = post
    const liked = !post.likedByMe
    setLikeError(undefined)
    setPost({ ...post, likedByMe: liked, likes: post.likes + (liked ? 1 : -1) })
    try {
      await (liked ? likePost(id) : unlikePost(id))
    } catch (err) {
      setPost(before)
      setLikeError(getErrorMessage(err))
    } finally {
      liking.current = false
    }
  }

  async function addComment(body: string, parentId?: string) {
    try {
      await createComment(id, { body, parentId })
    } catch (err) {
      throw new Error(getErrorMessage(err))
    }
    setPost((current) => current && { ...current, comments: current.comments + 1 })
    await loadComments().catch(() => undefined)
  }

  function handleSignOut() {
    signOut()
    setAuthenticated(false)
    setPost((current) => current && { ...current, likedByMe: false })
  }

  return (
    <MainTemplate title={post?.title ?? 'Post'} isAuthenticated={authenticated} onSignOut={handleSignOut}>
      {error ? (
        <>
          <h1 className="text-xl font-semibold">Post</h1>
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
          <a href="#/" className="self-start text-lg text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
            Voltar ao feed
          </a>
        </>
      ) : !post ? (
        <>
          <h1 className="sr-only">Post</h1>
          <p role="status" className="text-muted">
            Carregando post…
          </p>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-6">
            <PostDetail post={post} isAuthenticated={authenticated} onToggleLike={toggleLike} />
            {likeError && (
              <p role="alert" className="text-sm text-red-400">
                {likeError}
              </p>
            )}
            <CodeBlock code={post.code} />
          </div>
          <CommentList
            comments={comments}
            isAuthenticated={authenticated}
            onComment={(body) => addComment(body)}
            onReply={(parentId, body) => addComment(body, parentId)}
          />
        </>
      )}
    </MainTemplate>
  )
}
