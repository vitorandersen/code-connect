import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Comment } from '../../../api/types'
import { CommentList } from './CommentList'

const author = (handle: string) => ({ id: handle, name: handle, handle })

const thread: Comment[] = [
  {
    id: 'c1',
    postId: 'p1',
    parentId: null,
    body: 'Quanto tempo você levou?',
    createdAt: '',
    author: author('gabriel_luz'),
    replies: [{ id: 'c2', postId: 'p1', parentId: 'c1', body: 'Uns 3 dias!', createdAt: '', author: author('julio') }],
  },
]

describe('CommentList', () => {
  it('shows comments with their replies, which can be hidden', async () => {
    render(<CommentList comments={thread} isAuthenticated={false} onComment={vi.fn()} onReply={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Comentários' })).toBeInTheDocument()
    expect(screen.getByText('Quanto tempo você levou?')).toBeInTheDocument()
    expect(screen.getByText('Uns 3 dias!')).toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Ocultar respostas' }))
    expect(screen.getByText('Uns 3 dias!')).not.toBeVisible()
    expect(screen.getByRole('button', { name: 'Ver respostas (1)' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('asks a visitor to log in and offers no forms', () => {
    render(<CommentList comments={thread} isAuthenticated={false} onComment={vi.fn()} onReply={vi.fn()} />)

    expect(screen.getByRole('link', { name: 'Entre' })).toHaveAttribute('href', '#/login')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /responder/i })).not.toBeInTheDocument()
  })

  it('lets a logged-in user comment and reply', async () => {
    const onComment = vi.fn().mockResolvedValue(undefined)
    const onReply = vi.fn().mockResolvedValue(undefined)
    render(<CommentList comments={thread} isAuthenticated onComment={onComment} onReply={onReply} />)

    await userEvent.type(screen.getByRole('textbox', { name: 'Deixe seu comentário' }), 'Muito bom!')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(onComment).toHaveBeenCalledWith('Muito bom!')

    await userEvent.click(screen.getByRole('button', { name: 'Responder a @julio' }))
    const reply = screen.getByRole('textbox', { name: 'Resposta para @julio' })
    expect(reply).toHaveFocus()
    await userEvent.type(reply, 'Rápido!')
    await userEvent.click(screen.getByRole('button', { name: 'Responder' }))

    expect(onReply).toHaveBeenCalledWith('c2', 'Rápido!')
    expect(screen.queryByRole('textbox', { name: 'Resposta para @julio' })).not.toBeInTheDocument()
  })
})
