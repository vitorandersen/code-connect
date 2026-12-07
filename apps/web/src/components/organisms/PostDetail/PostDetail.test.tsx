import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Post } from '../../../api/types'
import { PostDetail } from './PostDetail'

const post: Post = {
  id: 'p1',
  title: 'Formulários acessíveis',
  body: 'Como ligar erros aos campos',
  code: 'const a = 1',
  thumbnailUrl: '/thumbnails/1.png',
  createdAt: '2026-12-01T10:00:00.000Z',
  author: { id: 'u1', name: 'Júlio Andrade', handle: 'julio' },
  likes: 12,
  comments: 3,
  likedByMe: true,
}

describe('PostDetail', () => {
  it('shows the title as the page heading', () => {
    render(<PostDetail post={post} isAuthenticated onToggleLike={vi.fn()} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Formulários acessíveis' })).toBeInTheDocument()
  })

  it('lets a logged-in user toggle the like', async () => {
    const onToggleLike = vi.fn()
    render(<PostDetail post={post} isAuthenticated onToggleLike={onToggleLike} />)
    const like = screen.getByRole('button', { name: '12 curtidas. Curtir' })
    expect(like).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(like)
    expect(onToggleLike).toHaveBeenCalledTimes(1)
  })

  it('sends a visitor to login instead of liking', () => {
    render(<PostDetail post={post} isAuthenticated={false} onToggleLike={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /curtir/i })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: '12 curtidas. Entre para curtir' })).toHaveAttribute('href', '#/login')
  })

  it('copies the link when the browser cannot share', async () => {
    const user = userEvent.setup()
    render(<PostDetail post={post} isAuthenticated={false} onToggleLike={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Compartilhar' }))

    expect(await navigator.clipboard.readText()).toBe(window.location.href)
    expect(screen.getByRole('status')).toHaveTextContent('Link copiado!')
  })

  it('says so when the link cannot be copied', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'))
    render(<PostDetail post={post} isAuthenticated={false} onToggleLike={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Compartilhar' }))

    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível copiar o link.')
  })
})
