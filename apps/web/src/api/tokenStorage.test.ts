import { clearToken, getToken, isAuthenticated, setToken } from './tokenStorage'

describe('tokenStorage', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('keeps the token in localStorage when "remember" is on', () => {
    setToken('jwt', true)
    expect(localStorage.length).toBe(1)
    expect(sessionStorage.length).toBe(0)
    expect(getToken()).toBe('jwt')
  })

  it('keeps the token in sessionStorage otherwise', () => {
    setToken('jwt', false)
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(1)
    expect(getToken()).toBe('jwt')
  })

  it('replaces a previous token and clears both stores', () => {
    setToken('old', true)
    setToken('new', false)
    expect(getToken()).toBe('new')
    clearToken()
    expect(getToken()).toBeNull()
  })

  it('reports whether a token is stored', () => {
    expect(isAuthenticated()).toBe(false)
    setToken('jwt', false)
    expect(isAuthenticated()).toBe(true)
  })
})
