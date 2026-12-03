import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SignupForm } from './SignupForm'

describe('SignupForm', () => {
  it('shows errors and does not submit when empty', async () => {
    const onSubmit = vi.fn()
    render(<SignupForm onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: /cadastrar/i }))
    expect(screen.getAllByRole('alert')).toHaveLength(3)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('requires a password of at least 8 characters', async () => {
    const onSubmit = vi.fn()
    render(<SignupForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana Souza')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@exemplo.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'curta')
    await userEvent.click(screen.getByRole('button', { name: /cadastrar/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('A senha deve ter pelo menos 8 caracteres')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the filled values', async () => {
    const onSubmit = vi.fn()
    render(<SignupForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana Souza')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@exemplo.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
    await userEvent.click(screen.getByRole('button', { name: /cadastrar/i }))
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Ana Souza',
      email: 'ana@exemplo.com',
      password: 'segredo123',
      remember: true,
    })
  })

  it('shows a form-level error and disables the button while submitting', () => {
    render(<SignupForm onSubmit={vi.fn()} submitting error="Este email já está cadastrado." />)
    expect(screen.getByRole('alert')).toHaveTextContent('Este email já está cadastrado.')
    expect(screen.getByRole('button', { name: /cadastrando/i })).toBeDisabled()
  })
})
