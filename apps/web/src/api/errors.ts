import axios from 'axios'

const DEFAULT_MESSAGES: Record<number, string> = {
  400: 'Verifique os dados informados.',
  401: 'Sua sessão expirou. Faça login novamente.',
}

const NETWORK_ERROR = 'Não foi possível conectar ao servidor. Tente novamente.'
const UNKNOWN_ERROR = 'Algo deu errado. Tente novamente.'

/** Turns an API error into a message for the user; `overrides` maps status codes to context-specific text. */
export function getErrorMessage(error: unknown, overrides: Record<number, string> = {}): string {
  if (!axios.isAxiosError(error)) return UNKNOWN_ERROR
  if (!error.response) return NETWORK_ERROR
  const { status } = error.response
  return overrides[status] ?? DEFAULT_MESSAGES[status] ?? UNKNOWN_ERROR
}
