import { render, screen } from '@testing-library/react'
import type { PostSummary } from '../../../api/types'
import { PostCard } from './PostCard'

const post: PostSummary = {
  id: 'p1',
  title: 'Formulários acessíveis',
  body: 'Como ligar erros aos campos',
  thumbnailUrl: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  author: { id: 'u1', name: 'Júlio Andrade', handle: 'julio' },
  likes: 12,
  comments: 3,
  likedByMe: false,
}

describe('PostCard', () => {
  it('links to the post and shows its stats and author', () => {
    render(<PostCard post={post} />)

    expect(screen.getByRole('link', { name: 'Formulários acessíveis' })).toHaveAttribute('href', '#/posts/p1')
    expect(screen.getByText('Como ligar erros aos campos')).toBeInTheDocument()
    expect(screen.getByText('curtidas').parentElement).toHaveTextContent('12')
    expect(screen.getByText('comentários').parentElement).toHaveTextContent('3')
    expect(screen.getByText('@julio')).toBeInTheDocument()
    expect(screen.getByText('Post sem imagem')).toBeInTheDocument()
  })
})
