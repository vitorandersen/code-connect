const KEY = 'codeconnect.accessToken'

export function getToken(): string | null {
  return localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)
}

/** "Lembrar-me" keeps the token across browser restarts; otherwise it lasts for the tab session. */
export function setToken(token: string, remember: boolean): void {
  clearToken()
  ;(remember ? localStorage : sessionStorage).setItem(KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}

/** Whether a token is stored; the API still decides whether it is valid. */
export function isAuthenticated(): boolean {
  return getToken() !== null
}
