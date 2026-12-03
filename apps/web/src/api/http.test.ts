import { AxiosError } from 'axios'
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { getCurrentUser, signIn } from './auth'
import { http } from './http'
import { getToken, setToken } from './tokenStorage'

// A stub adapter stands in for the network: it records each request and answers with `status`.
function stubAdapter(status: number, data: unknown = {}) {
  const requests: InternalAxiosRequestConfig[] = []
  const adapter: AxiosAdapter = (config) => {
    requests.push(config)
    const response = { status, statusText: '', headers: {}, config, data }
    return status < 400
      ? Promise.resolve(response)
      : Promise.reject(new AxiosError('error', undefined, config, undefined, response))
  }
  http.defaults.adapter = adapter
  return requests
}

describe('http', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    window.location.hash = '#/'
  })

  it('sends the stored token as a Bearer Authorization header', async () => {
    const requests = stubAdapter(200, { id: '1', name: 'Ana', email: 'ana@exemplo.com', createdAt: '' })
    setToken('jwt', true)
    await expect(getCurrentUser()).resolves.toMatchObject({ name: 'Ana' })
    expect(requests[0].url).toBe('/users/me')
    expect(requests[0].headers.Authorization).toBe('Bearer jwt')
  })

  it('omits the Authorization header without a token', async () => {
    const requests = stubAdapter(200)
    await getCurrentUser()
    expect(requests[0].headers.Authorization).toBeUndefined()
  })

  it('clears the token and goes to login when the API answers 401', async () => {
    stubAdapter(401)
    setToken('expired', true)
    await expect(getCurrentUser()).rejects.toBeInstanceOf(AxiosError)
    expect(getToken()).toBeNull()
    expect(window.location.hash).toBe('#/login')
  })

  it('leaves a failed login to the page instead of redirecting', async () => {
    stubAdapter(401)
    await expect(signIn({ email: 'ana@exemplo.com', password: 'errada' })).rejects.toBeInstanceOf(AxiosError)
    expect(window.location.hash).toBe('#/')
  })
})
