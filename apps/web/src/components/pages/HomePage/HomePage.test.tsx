import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getCurrentUser, signOut } from '../../../api/auth'
import { HomePage } from './HomePage'

vi.mock('../../../api/auth')

describe('HomePage', () => {
  beforeEach(() => {
    window.location.hash = '#/'
  })

  it('greets the logged-in user', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: '1', name: 'Ana Souza', email: 'ana@exemplo.com', createdAt: '' })
    render(<HomePage />)
    expect(screen.getByRole('status')).toHaveTextContent('Carregando…')
    expect(await screen.findByText('Olá, Ana Souza!')).toBeInTheDocument()
  })

  it('shows an alert when the user cannot be loaded', async () => {
    vi.mocked(getCurrentUser).mockRejectedValue(new Error('boom'))
    render(<HomePage />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado. Tente novamente.')
  })

  it('logs out and goes to the login page', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: '1', name: 'Ana Souza', email: 'ana@exemplo.com', createdAt: '' })
    render(<HomePage />)
    await userEvent.click(screen.getByRole('button', { name: /sair/i }))
    expect(signOut).toHaveBeenCalled()
    expect(window.location.hash).toBe('#/login')
  })
})
