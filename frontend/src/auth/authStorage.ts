import { jwtDecode } from 'jwt-decode'
import type { Session } from './types'

const KEY = 'pedidos.session'


export const authStorage = {
  get(): Session | null {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return null
      const session = JSON.parse(raw) as Session
      if (!session.token || isExpired(session.expiresAt)) {
        localStorage.removeItem(KEY)
        return null
      }
      return session
    } catch {
      localStorage.removeItem(KEY)
      return null
    }
  },
  set(session: Session) {
    localStorage.setItem(KEY, JSON.stringify(session))
  },
  clear() {
    localStorage.removeItem(KEY)
  },
}

export function isExpired(expiresAt: number, skewMs = 5_000): boolean {
  return Date.now() >= expiresAt - skewMs
}


export function getTokenExpiration(token: string): number {
  const { exp } = jwtDecode<{ exp?: number }>(token)
  if (!exp) throw new Error('El token no contiene fecha de expiración.')
  return exp * 1000
}
