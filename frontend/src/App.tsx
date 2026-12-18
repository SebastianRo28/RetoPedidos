import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './auth/AuthContext'
import { PublicOnly, RequireAuth, RequireRole } from './auth/RouteGuards'
import { toApiError } from './api/errors'
import { AppLayout } from './components/layout/AppLayout'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/StatusPages'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const { status } = toApiError(error)
        return (status === 0 || status >= 500) && failureCount < 2
      },
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
    },
    mutations: { retry: false },
  },
})

const router = createBrowserRouter([
  {
    element: <PublicOnly />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, lazy: () => import('./pages/DashboardPage').then((m) => ({ Component: m.DashboardPage })) },
          { path: 'pedidos', lazy: () => import('./pages/PedidosListPage').then((m) => ({ Component: m.PedidosListPage })) },
          { path: 'pedidos/nuevo', lazy: () => import('./pages/PedidoCreatePage').then((m) => ({ Component: m.PedidoCreatePage })) },
          { path: 'pedidos/:id/editar', lazy: () => import('./pages/PedidoEditPage').then((m) => ({ Component: m.PedidoEditPage })) },
          {
            element: <RequireRole rol="Admin" />,
            children: [{ path: 'admin', lazy: () => import('./pages/AdminPage').then((m) => ({ Component: m.AdminPage })) }],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </QueryClientProvider>
  )
}
