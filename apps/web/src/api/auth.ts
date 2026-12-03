import { http } from './http'
import { clearToken } from './tokenStorage'
import type { CreateSessionInput, CreateUserInput, Session, User } from './types'

/** POST /users — sign up. */
export async function signUp(input: CreateUserInput): Promise<User> {
  const { data } = await http.post<User>('/users', input)
  return data
}

/** POST /sessions — log in and get a JWT. */
export async function signIn(input: CreateSessionInput): Promise<Session> {
  const { data } = await http.post<Session>('/sessions', input)
  return data
}

/** GET /users/me — the logged-in user. */
export async function getCurrentUser(): Promise<User> {
  const { data } = await http.get<User>('/users/me')
  return data
}

/** Sessions are stateless JWTs, so logging out only forgets the token. */
export function signOut(): void {
  clearToken()
}
