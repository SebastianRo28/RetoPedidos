import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'
import type { Rol } from './types'
import { ForbiddenPage } from '../pages/StatusPages'


export function RequireAuth() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}


export function RequireRole({ rol }: { rol: Rol }) {
  const { hasRole } = useAuth()
  return hasRole(rol) ? <Outlet /> : <ForbiddenPage />
}


export function PublicOnly() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}
