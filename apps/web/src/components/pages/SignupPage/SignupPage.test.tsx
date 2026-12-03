import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosHeaders } from 'axios'
import { signIn, signUp } from '../../../api/auth'
import { getToken } from '../../../api/tokenStorage'
import { SignupPage } from './SignupPage'

vi.mock('../../../api/auth')

function httpError(status: number) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('error', undefined, config, undefined, { status, statusText: '', headers: {}, config, data: {} })
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Nome'), 'Ana Souza')
  await userEvent.type(screen.getByLabelText('Email'), 'ana@exemplo.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: /cadastrar/i }))
}

describe('SignupPage', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    window.location.hash = '#/cadastro'
  })

  it('renders the signup screen', () => {
    render(<SignupPage />)
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /faça seu login/i })).toBeInTheDocument()
  })

  it('signs up, logs in and goes to the home page', async () => {
    vi.mocked(signUp).mockResolvedValue({ id: '1', name: 'Ana Souza', email: 'ana@exemplo.com', createdAt: '' })
    vi.mocked(signIn).mockResolvedValue({ accessToken: 'jwt', tokenType: 'Bearer', expiresIn: 3600 })
    render(<SignupPage />)
    await fillAndSubmit()
    expect(signUp).toHaveBeenCalledWith({ name: 'Ana Souza', email: 'ana@exemplo.com', password: 'segredo123' })
    expect(signIn).toHaveBeenCalledWith({ email: 'ana@exemplo.com', password: 'segredo123' })
    expect(getToken()).toBe('jwt')
    expect(window.location.hash).toBe('#/')
  })

  it('shows an alert when the email is already registered', async () => {
    vi.mocked(signUp).mockRejectedValue(httpError(409))
    render(<SignupPage />)
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Este email já está cadastrado.')
    expect(getToken()).toBeNull()
  })
})
