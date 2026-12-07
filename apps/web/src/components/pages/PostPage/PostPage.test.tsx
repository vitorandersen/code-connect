import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosHeaders } from 'axios'
import { createComment, getPost, likePost, listComments, unlikePost } from '../../../api/posts'
import { setToken } from '../../../api/tokenStorage'
import type { Comment, Post } from '../../../api/types'
import { PostPage } from './PostPage'

vi.mock('../../../api/auth')
vi.mock('../../../api/posts')

const post: Post = {
  id: 'p1',
  title: 'Formulários acessíveis',
  body: 'Como ligar erros aos campos',
  code: 'const a = 1',
  thumbnailUrl: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  author: { id: 'u1', name: 'Júlio Andrade', handle: 'julio' },
  likes: 12,
  comments: 1,
  likedByMe: false,
}

const comment: Comment = {
  id: 'c1',
  postId: 'p1',
  parentId: null,
  body: 'Achei muito bom!',
  createdAt: '',
  author: { id: 'u2', name: 'Márcia Souza', handle: 'marcia' },
  replies: [],
}

function httpError(status: number) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('error', undefined, config, undefined, {
    status,
    statusText: '',
    headers: {},
    config,
    data: {},
  })
}

describe('PostPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    vi.mocked(getPost).mockResolvedValue(post)
    vi.mocked(listComments).mockResolvedValue({ items: [comment], total: 1, page: 1, limit: 50 })
  })

  it('shows the post, its code and comments to a visitor, without like or comment controls', async () => {
    render(<PostPage id="p1" />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Formulários acessíveis' })).toBeInTheDocument()
    expect(document.title).toBe('Formulários acessíveis | CODE CONNECT')
    expect(screen.getByRole('region', { name: 'Código:' })).toHaveTextContent('const a = 1')
    expect(screen.getByText('Achei muito bom!')).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: /curtir/i })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /entre para curtir/i })).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('likes and unlikes right away', async () => {
    setToken('jwt', true)
    render(<PostPage id="p1" />)

    await userEvent.click(await screen.findByRole('button', { name: '12 curtidas. Curtir' }))
    expect(likePost).toHaveBeenCalledWith('p1')
    const like = screen.getByRole('button', { name: '13 curtidas. Curtir' })
    expect(like).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(like)
    expect(unlikePost).toHaveBeenCalledWith('p1')
    expect(screen.getByRole('button', { name: '12 curtidas. Curtir' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('ignores a second click while the like is being saved', async () => {
    setToken('jwt', true)
    let finishLike: () => void = () => {}
    vi.mocked(likePost).mockReturnValueOnce(new Promise((resolve) => (finishLike = resolve)))
    render(<PostPage id="p1" />)

    await userEvent.click(await screen.findByRole('button', { name: '12 curtidas. Curtir' }))
    await userEvent.click(screen.getByRole('button', { name: '13 curtidas. Curtir' }))
    finishLike()

    expect(likePost).toHaveBeenCalledTimes(1)
    expect(unlikePost).not.toHaveBeenCalled()
    expect(await screen.findByRole('button', { name: '13 curtidas. Curtir' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('rolls the like back when the API refuses it', async () => {
    setToken('jwt', true)
    vi.mocked(likePost).mockRejectedValueOnce(httpError(500))
    render(<PostPage id="p1" />)

    await userEvent.click(await screen.findByRole('button', { name: '12 curtidas. Curtir' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado.')
    expect(screen.getByRole('button', { name: '12 curtidas. Curtir' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('comments and replies, then reloads the comments', async () => {
    setToken('jwt', true)
    vi.mocked(createComment).mockResolvedValue({ ...comment, id: 'c2' })
    render(<PostPage id="p1" />)

    await userEvent.type(await screen.findByRole('textbox', { name: 'Deixe seu comentário' }), 'Valeu!')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(createComment).toHaveBeenCalledWith('p1', { body: 'Valeu!', parentId: undefined })
    expect(listComments).toHaveBeenCalledTimes(2)

    await userEvent.click(screen.getByRole('button', { name: 'Responder a @marcia' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Resposta para @marcia' }), 'Obrigado!')
    await userEvent.click(screen.getByRole('button', { name: 'Responder' }))
    expect(createComment).toHaveBeenLastCalledWith('p1', { body: 'Obrigado!', parentId: 'c1' })
  })

  it('explains a post that does not exist', async () => {
    vi.mocked(getPost).mockRejectedValue(httpError(404))
    render(<PostPage id="p1" />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Este post não existe ou foi removido.')
    expect(screen.getByRole('link', { name: 'Voltar ao feed' })).toHaveAttribute('href', '#/')
  })

  it('signs out in place and hides the comment box', async () => {
    setToken('jwt', true)
    render(<PostPage id="p1" />)
    await screen.findByRole('textbox', { name: 'Deixe seu comentário' })

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))

    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})
