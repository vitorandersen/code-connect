import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { signOut } from '../../../api/auth'
import { listPosts } from '../../../api/posts'
import { setToken } from '../../../api/tokenStorage'
import type { PostPage, PostSummary } from '../../../api/types'
import { FeedPage } from './FeedPage'

vi.mock('../../../api/auth')
vi.mock('../../../api/posts')

const post = (id: string, title: string): PostSummary => ({
  id,
  title,
  body: 'Descrição',
  thumbnailUrl: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  author: { id: 'u1', name: 'Júlio Andrade', handle: 'julio' },
  likes: 1,
  comments: 0,
  likedByMe: false,
})

const pageOf = (items: PostSummary[], total = items.length, page = 1): PostPage => ({ items, total, page, limit: 12 })

describe('FeedPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    vi.mocked(listPosts).mockResolvedValue(pageOf([post('1', 'Formulários acessíveis'), post('2', 'Grid responsivo')]))
  })

  it('lists the newest posts for a visitor, with "Login" in the menu', async () => {
    render(<FeedPage />)

    expect(await screen.findByRole('link', { name: 'Formulários acessíveis' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Grid responsivo' })).toBeInTheDocument()
    expect(listPosts).toHaveBeenCalledWith({ q: undefined, sort: '-createdAt', page: 1, limit: 12 })
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
  })

  it('searches the backend with every term and clears them', async () => {
    render(<FeedPage />)
    const box = screen.getByRole('searchbox', { name: 'Buscar posts' })

    await userEvent.type(box, 'react{Enter}')
    await userEvent.type(box, 'acessib{Enter}')

    expect(listPosts).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'react acessib', page: 1 }))
    const terms = screen.getByRole('list', { name: 'Termos da busca' })
    expect(within(terms).getAllByRole('listitem')).toHaveLength(2)

    await userEvent.click(screen.getByRole('button', { name: 'Remover "react"' }))
    expect(listPosts).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'acessib' }))

    await userEvent.click(screen.getByRole('button', { name: 'Limpar tudo' }))
    expect(listPosts).toHaveBeenLastCalledWith(expect.objectContaining({ q: undefined }))
    expect(screen.queryByRole('list', { name: 'Termos da busca' })).not.toBeInTheDocument()
  })

  it('says when nothing matches', async () => {
    vi.mocked(listPosts).mockResolvedValue(pageOf([]))
    render(<FeedPage />)
    expect(await screen.findByText('Nenhum post encontrado.')).toBeInTheDocument()
  })

  it('switches to the most liked posts', async () => {
    render(<FeedPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
    expect(listPosts).toHaveBeenLastCalledWith(expect.objectContaining({ sort: '-likes' }))
  })

  it('loads the next page', async () => {
    vi.mocked(listPosts)
      .mockResolvedValueOnce(pageOf([post('1', 'Primeiro')], 2))
      .mockResolvedValueOnce(pageOf([post('2', 'Segundo')], 2, 2))
    render(<FeedPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais' }))

    expect(await screen.findByRole('link', { name: 'Segundo' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Primeiro' })).toBeInTheDocument()
    expect(listPosts).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }))
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument()
  })

  it('drops a "Carregar mais" answer that arrives after a new search', async () => {
    let answerPage2: (page: PostPage) => void = () => {}
    vi.mocked(listPosts)
      .mockResolvedValueOnce(pageOf([post('1', 'Primeiro')], 2))
      .mockReturnValueOnce(new Promise((resolve) => (answerPage2 = resolve)))
      .mockResolvedValueOnce(pageOf([post('3', 'Resultado da busca')]))
    render(<FeedPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais' }))
    await userEvent.type(screen.getByRole('searchbox'), 'react{Enter}')
    await screen.findByRole('link', { name: 'Resultado da busca' })
    answerPage2(pageOf([post('2', 'Segundo')], 2, 2))

    expect(await screen.findByRole('link', { name: 'Resultado da busca' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Segundo' })).not.toBeInTheDocument()
  })

  it('shows an alert when the feed cannot be loaded', async () => {
    vi.mocked(listPosts).mockRejectedValue(new AxiosError('offline'))
    render(<FeedPage />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível conectar ao servidor.')
  })

  it('signs out in place: the menu switches from "Sair" to "Login"', async () => {
    setToken('jwt', true)
    render(<FeedPage />)

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))

    expect(signOut).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
  })
})
