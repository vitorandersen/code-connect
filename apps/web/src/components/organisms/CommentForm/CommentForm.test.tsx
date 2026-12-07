import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CommentForm } from './CommentForm'

describe('CommentForm', () => {
  it('submits the trimmed text and clears the field', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<CommentForm label="Seu comentário" submitLabel="Comentar" onSubmit={onSubmit} />)
    const field = screen.getByRole('textbox', { name: 'Seu comentário' })

    await userEvent.type(field, '  Muito bom!  ')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))

    expect(onSubmit).toHaveBeenCalledWith('Muito bom!')
    expect(field).toHaveValue('')
  })

  it('flags an empty comment and links the error to the field (3.3.1)', async () => {
    const onSubmit = vi.fn()
    render(<CommentForm label="Seu comentário" submitLabel="Comentar" onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))

    const field = screen.getByRole('textbox')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('Escreva algo antes de enviar.')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('shows the error of a failed submission and keeps the text', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Sem conexão.'))
    render(<CommentForm label="Seu comentário" submitLabel="Comentar" onSubmit={onSubmit} />)

    await userEvent.type(screen.getByRole('textbox'), 'Oi')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão.')
    expect(screen.getByRole('textbox')).toHaveValue('Oi')
  })

  it('can be cancelled', async () => {
    const onCancel = vi.fn()
    render(<CommentForm label="Resposta" submitLabel="Responder" onSubmit={vi.fn()} onCancel={onCancel} />)
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
})
