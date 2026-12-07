import { useEffect, useState } from 'react'
import { signOut } from '../../../api/auth'
import { getErrorMessage } from '../../../api/errors'
import { listPosts } from '../../../api/posts'
import { isAuthenticated } from '../../../api/tokenStorage'
import type { PostSort, PostSummary } from '../../../api/types'
import { SearchBar } from '../../molecules/SearchBar'
import { SearchChips } from '../../molecules/SearchChips'
import { SortTabs } from '../../molecules/SortTabs'
import { PostCard } from '../../organisms/PostCard'
import { MainTemplate } from '../../templates/MainTemplate'

const PAGE_SIZE = 12

type Results = {
  /** The search the results answer; while it differs from the current one, the feed is loading. */
  key: string
  posts: PostSummary[]
  total: number
  page: number
  error?: string
}

/** The public feed: full-text search by terms, sort tabs and the post cards. */
export function FeedPage() {
  const [authenticated, setAuthenticated] = useState(isAuthenticated)
  const [terms, setTerms] = useState<string[]>([])
  const [sort, setSort] = useState<PostSort>('-createdAt')
  const [results, setResults] = useState<Results>()
  const [loadingMore, setLoadingMore] = useState(false)

  const q = terms.join(' ')
  const key = JSON.stringify([q, sort, authenticated])
  const loading = results?.key !== key
  const posts = loading ? [] : results.posts
  const total = loading ? 0 : results.total
  const error = loading ? undefined : results.error

  // A new search, order or login state starts again from the first page.
  useEffect(() => {
    let active = true
    listPosts({ q: q || undefined, sort, page: 1, limit: PAGE_SIZE })
      .then(({ items, total }) => active && setResults({ key, posts: items, total, page: 1 }))
      .catch(
        (err: unknown) =>
          active && setResults({ key, posts: [], total: 0, page: 1, error: getErrorMessage(err) }),
      )
    return () => {
      active = false
    }
  }, [key, q, sort])

  async function loadMore() {
    if (!results) return
    const { key: requested, page } = results
    // Only applies to the search it was asked for: a new search may have started meanwhile.
    const update = (change: (current: Results) => Results) =>
      setResults((current) => (current?.key === requested ? change(current) : current))

    setLoadingMore(true)
    try {
      const next = await listPosts({ q: q || undefined, sort, page: page + 1, limit: PAGE_SIZE })
      update((current) => ({
        ...current,
        posts: [...current.posts, ...next.items],
        total: next.total,
        page: next.page,
        error: undefined,
      }))
    } catch (err) {
      update((current) => ({ ...current, error: getErrorMessage(err) }))
    } finally {
      setLoadingMore(false)
    }
  }

  function addTerm(term: string) {
    setTerms((current) => (current.some((t) => t.toLowerCase() === term.toLowerCase()) ? current : [...current, term]))
  }

  function handleSignOut() {
    signOut()
    setAuthenticated(false)
  }

  return (
    <MainTemplate title="Feed" current="feed" isAuthenticated={authenticated} onSignOut={handleSignOut}>
      {/* The Figma has no visible title; the heading names the page for screen readers. */}
      <h1 className="sr-only">Feed</h1>

      <div className="flex flex-col gap-4">
        <SearchBar onAddTerm={addTerm} />
        <SearchChips
          terms={terms}
          onRemove={(term) => setTerms((current) => current.filter((t) => t !== term))}
          onClear={() => setTerms([])}
        />
      </div>

      <section aria-labelledby="feed-results" className="flex flex-col gap-8">
        <h2 id="feed-results" className="sr-only">
          Posts
        </h2>
        <SortTabs value={sort} onChange={setSort} />

        <p role="status" className={!loading && !error && posts.length === 0 ? 'text-center text-lg text-muted' : 'sr-only'}>
          {loading
            ? 'Carregando posts…'
            : error
              ? ''
              : posts.length === 0
                ? 'Nenhum post encontrado.'
                : `${total} ${total === 1 ? 'post encontrado' : 'posts encontrados'}.`}
        </p>
        {error && (
          <p role="alert" className="text-center text-sm text-red-400">
            {error}
          </p>
        )}

        {posts.length > 0 && (
          <ul className="grid gap-6 lg:grid-cols-2">
            {posts.map((post) => (
              <li key={post.id} className="flex">
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        )}

        {posts.length < total && (
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="cursor-pointer self-center rounded-lg border border-primary px-6 py-3 text-lg text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingMore ? 'Carregando…' : 'Carregar mais'}
          </button>
        )}
      </section>
    </MainTemplate>
  )
}
