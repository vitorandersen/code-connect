import { http } from './http'
import type { Comment, CommentPage, CreateCommentInput, Post, PostPage, PostSort } from './types'

export type ListPostsParams = {
  /** Full-text search: every word must match, as a prefix. */
  q?: string
  sort?: PostSort
  page?: number
  limit?: number
}

/** GET /posts — the feed. Public; with a token `likedByMe` is personalized. */
export async function listPosts(params: ListPostsParams = {}): Promise<PostPage> {
  const { data } = await http.get<PostPage>('/posts', { params })
  return data
}

/** GET /posts/:id — one post with its code. */
export async function getPost(id: string): Promise<Post> {
  const { data } = await http.get<Post>(`/posts/${id}`)
  return data
}

/** PUT /posts/:id/like — idempotent. */
export async function likePost(id: string): Promise<void> {
  await http.put(`/posts/${id}/like`)
}

/** DELETE /posts/:id/like — idempotent. */
export async function unlikePost(id: string): Promise<void> {
  await http.delete(`/posts/${id}/like`)
}

/** GET /posts/:id/comments — top-level comments with their replies. */
export async function listComments(id: string, params: { page?: number; limit?: number } = {}): Promise<CommentPage> {
  const { data } = await http.get<CommentPage>(`/posts/${id}/comments`, { params })
  return data
}

/** POST /posts/:id/comments — a comment, or a reply when `parentId` is set. */
export async function createComment(id: string, input: CreateCommentInput): Promise<Comment> {
  const { data } = await http.post<Comment>(`/posts/${id}/comments`, input)
  return data
}
