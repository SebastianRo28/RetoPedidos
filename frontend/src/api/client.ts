import axios from 'axios'
import { authStorage } from '../auth/authStorage'

export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:5080').replace(/\/$/, '')


export const http = axios.create({
  baseURL: API_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

type UnauthorizedListener = (reason: 'expired' | 'invalid') => void
let onUnauthorized: UnauthorizedListener | null = null

export function setUnauthorizedListener(listener: UnauthorizedListener | null) {
  onUnauthorized = listener
}

http.interceptors.request.use((config) => {
  const session = authStorage.get()
  if (session?.token) config.headers.Authorization = `Bearer ${session.token}`
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes('/auth/login')
    if (error.response?.status === 401 && !isLogin) {
      const expired = error.response.headers?.['x-token-expired'] === 'true'
      onUnauthorized?.(expired ? 'expired' : 'invalid')
    }
    return Promise.reject(error)
  },
)
