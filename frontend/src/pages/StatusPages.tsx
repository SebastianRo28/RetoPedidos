import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/Feedback'

export function ForbiddenPage() {
  return (
    <Card>
      <EmptyState
        icon={<ShieldAlert className="size-6" />}
        title="Acceso restringido"
        description="Esta sección solo está disponible para usuarios con rol Administrador."
        action={
          <Link to="/">
            <Button variant="secondary">Ir al inicio</Button>
          </Link>
        }
      />
    </Card>
  )
}

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-sm font-semibold text-brand-700">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Página no encontrada</h1>
      <p className="mt-2 text-sm text-slate-500">La página que busca no existe o fue movida.</p>
      <Link to="/" className="mt-6">
        <Button>Volver al inicio</Button>
      </Link>
    </div>
  )
}
