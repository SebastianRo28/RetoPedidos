import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Clock, LayoutDashboard, LogOut, Menu, Package, PackagePlus, ShieldCheck, X } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import { cn } from '../../lib/cn'
import { formatCountdown } from '../../lib/format'

const navItems = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/pedidos', label: 'Pedidos', icon: Package, end: true },
  { to: '/pedidos/nuevo', label: 'Nuevo pedido', icon: PackagePlus, end: true },
]

export function AppLayout() {
  const { usuario, hasRole, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setMobileOpen(false), [location.pathname])

  const items = hasRole('Admin')
    ? [...navItems, { to: '/admin', label: 'Administración', icon: ShieldCheck, end: true }]
    : navItems

  const sidebar = (
    <nav aria-label="Navegación principal" className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Package className="size-4.5" aria-hidden />
        </div>
        <span className="text-base font-semibold text-white">Gestión de Pedidos</span>
      </div>
      <ul className="mt-2 flex-1 space-y-1 px-3">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white',
                )
              }
            >
              <Icon className="size-4.5" aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="border-t border-white/10 p-4">
        <p className="truncate text-sm font-medium text-white">{usuario?.nombreCompleto}</p>
        <p className="truncate text-xs text-slate-400">{usuario?.email}</p>
        <button
          onClick={() => logout('manual')}
          className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4" aria-hidden /> Cerrar sesión
        </button>
      </div>
    </nav>
  )

  return (
    <div className="min-h-dvh">
      {/* Sidebar escritorio */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-slate-900 lg:block">{sidebar}</aside>

      {/* Sidebar móvil */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="animate-fade-in relative h-full w-64 bg-slate-900">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-slate-300 hover:text-white"
              aria-label="Cerrar menú"
            >
              <X className="size-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Abrir menú"
          >
            <Menu className="size-5" />
          </button>
          <div className="flex-1" />
          <SessionTimer />
          <span
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
              usuario?.rol === 'Admin' ? 'bg-violet-50 text-violet-700 ring-violet-200' : 'bg-slate-50 text-slate-700 ring-slate-200',
            )}
          >
            {usuario?.rol === 'Admin' ? 'Administrador' : 'Usuario'}
          </span>
          <div
            className="flex size-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800"
            title={usuario?.nombreCompleto}
            aria-hidden
          >
            {usuario?.nombreCompleto?.charAt(0).toUpperCase()}
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}


function SessionTimer() {
  const { expiresAt } = useAuth()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  if (!expiresAt) return null
  const remaining = expiresAt - now
  const warning = remaining < 5 * 60_000

  return (
    <div
      className={cn(
        'hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium tabular-nums sm:flex',
        warning ? 'bg-amber-50 text-amber-700' : 'text-slate-500',
      )}
      title="Tiempo restante de la sesión"
    >
      <Clock className="size-3.5" aria-hidden />
      Sesión: {formatCountdown(remaining)}
    </div>
  )
}
