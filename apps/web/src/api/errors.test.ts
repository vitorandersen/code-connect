import { AxiosError, AxiosHeaders } from 'axios'
import { getErrorMessage } from './errors'

function httpError(status?: number) {
  const config = { headers: new AxiosHeaders() }
  const response = status ? { status, statusText: '', headers: {}, config, data: {} } : undefined
  return new AxiosError('error', undefined, config, undefined, response)
}

describe('getErrorMessage', () => {
  it('uses the override for the status when given', () => {
    expect(getErrorMessage(httpError(409), { 409: 'Este email já está cadastrado.' })).toBe(
      'Este email já está cadastrado.',
    )
  })

  it('falls back to a default message per status', () => {
    expect(getErrorMessage(httpError(400))).toBe('Verifique os dados informados.')
    expect(getErrorMessage(httpError(500))).toBe('Algo deu errado. Tente novamente.')
  })

  it('reports a network error when there is no response', () => {
    expect(getErrorMessage(httpError())).toBe('Não foi possível conectar ao servidor. Tente novamente.')
  })

  it('handles errors that are not from axios', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('Algo deu errado. Tente novamente.')
  })
})
