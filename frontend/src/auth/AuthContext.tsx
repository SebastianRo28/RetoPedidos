import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { setUnauthorizedListener } from '../api/client'
import { authApi } from './authApi'
import { authStorage, getTokenExpiration } from './authStorage'
import type { LoginRequest, Rol, Session, Usuario } from './types'

export interface AuthContextValue {
  usuario: Usuario | null
  expiresAt: number | null
  isAuthenticated: boolean
  login: (request: LoginRequest) => Promise<Usuario>
  logout: (reason?: 'manual' | 'expired' | 'invalid') => void
  hasRole: (rol: Rol) => boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(() => authStorage.get())

  const logout = useCallback<AuthContextValue['logout']>((reason = 'manual') => {
    authStorage.clear()
    queryClient.clear()
    setSession((current) => {
      if (current && reason === 'expired') toast.warning('Su sesión expiró. Inicie sesión nuevamente.')
      if (current && reason === 'invalid') toast.error('Su sesión ya no es válida. Inicie sesión nuevamente.')
      return null
    })
  }, [queryClient])

  const login = useCallback(async (request: LoginRequest) => {
    const response = await authApi.login(request)
    const next: Session = {
      token: response.token,
      expiresAt: getTokenExpiration(response.token),
      usuario: response.usuario,
    }
    authStorage.set(next)
    setSession(next)
    return next.usuario
  }, [])


  useEffect(() => {
    if (!session) return
    const ms = session.expiresAt - Date.now()
    const id = setTimeout(() => logout('expired'), Math.max(ms, 0))
    return () => clearTimeout(id)
  }, [session, logout])


  useEffect(() => {
    setUnauthorizedListener((reason) => logout(reason))
    return () => setUnauthorizedListener(null)
  }, [logout])


  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === 'pedidos.session') setSession(authStorage.get())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    usuario: session?.usuario ?? null,
    expiresAt: session?.expiresAt ?? null,
    isAuthenticated: !!session,
    login,
    logout,
    hasRole: (rol) => session?.usuario.rol === rol,
  }), [session, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
