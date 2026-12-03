import axios from 'axios'
import { clearToken, getToken } from './tokenStorage'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(undefined, (error: unknown) => {
  // A 401 on any call but the login itself means the token is missing, invalid or expired.
  if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.url !== '/sessions') {
    clearToken()
    window.location.hash = '#/login'
  }
  return Promise.reject(error)
})
