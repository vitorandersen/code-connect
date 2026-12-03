import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosHeaders } from 'axios'
import { signIn } from '../../../api/auth'
import { getToken } from '../../../api/tokenStorage'
import { LoginPage } from './LoginPage'

vi.mock('../../../api/auth')

function httpError(status: number) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('error', undefined, config, undefined, { status, statusText: '', headers: {}, config, data: {} })
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Email'), 'ana@exemplo.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: /login/i }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    window.location.hash = '#/login'
  })

  it('renders the login screen', () => {
    render(<LoginPage />)
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /crie seu cadastro/i })).toBeInTheDocument()
  })

  it('logs in, stores the token and goes to the home page', async () => {
    vi.mocked(signIn).mockResolvedValue({ accessToken: 'jwt', tokenType: 'Bearer', expiresIn: 3600 })
    render(<LoginPage />)
    await fillAndSubmit()
    expect(signIn).toHaveBeenCalledWith({ email: 'ana@exemplo.com', password: 'segredo123' })
    expect(getToken()).toBe('jwt')
    expect(window.location.hash).toBe('#/')
  })

  it('shows an alert when the credentials are rejected', async () => {
    vi.mocked(signIn).mockRejectedValue(httpError(401))
    render(<LoginPage />)
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha inválidos.')
    expect(getToken()).toBeNull()
    expect(screen.getByRole('button', { name: /login/i })).toBeEnabled()
  })
})
