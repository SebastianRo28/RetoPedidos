import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Banknote, Package, PackagePlus, Receipt } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { toApiError } from '../api/errors'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ErrorState, Skeleton } from '../components/ui/Feedback'
import { EstadoBadge } from '../features/pedidos/components/EstadoBadge'
import { ESTADO_META } from '../features/pedidos/estados'
import { usePedidos, useResumen } from '../features/pedidos/hooks'
import { formatCurrency, formatDate, formatNumber } from '../lib/format'

export function DashboardPage() {
  const { usuario } = useAuth()
  const resumen = useResumen()
  const recientes = usePedidos({ page: 1, pageSize: 5, sortBy: 'fecha', sortDir: 'desc' })

  return (
    <>
      <PageHeader
        title={`Hola, ${usuario?.nombreCompleto.split(' ')[0] ?? ''}`}
        description="Resumen general de los pedidos activos."
        actions={
          <Link to="/pedidos/nuevo">
            <Button icon={<PackagePlus className="size-4" />}>Nuevo pedido</Button>
          </Link>
        }
      />

      {resumen.isError ? (
        <Card>
          <ErrorState message={toApiError(resumen.error).message} onRetry={() => resumen.refetch()} />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <Kpi icon={<Package className="size-5" />} label="Pedidos activos" value={resumen.data && formatNumber(resumen.data.totalPedidos)} />
          <Kpi icon={<Banknote className="size-5" />} label="Monto total" value={resumen.data && formatCurrency(resumen.data.montoTotal)} />
          <Kpi icon={<Receipt className="size-5" />} label="Ticket promedio" value={resumen.data && formatCurrency(resumen.data.ticketPromedio)} />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Pedidos por estado</h2>
          <div className="mt-5 space-y-4">
            {resumen.isPending
              ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-8" />)
              : resumen.data?.porEstado.map(({ estado, cantidad, monto }) => {
                  const pct = resumen.data.totalPedidos ? (cantidad / resumen.data.totalPedidos) * 100 : 0
                  return (
                    <div key={estado}>
                      <div className="mb-1.5 flex items-baseline justify-between text-sm">
                        <span className="font-medium text-slate-700">{ESTADO_META[estado].label}</span>
                        <span className="tabular-nums text-slate-500">
                          {cantidad} · {formatCurrency(monto)}
                        </span>
                      </div>
                      <div
                        className="h-2 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-valuenow={Math.round(pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={ESTADO_META[estado].label}
                      >
                        <div className={`h-full rounded-full ${ESTADO_META[estado].bar}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between px-6 pt-6">
            <h2 className="text-sm font-semibold text-slate-900">Pedidos recientes</h2>
            <Link to="/pedidos" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800">
              Ver todos <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-slate-100">
            {recientes.isPending
              ? Array.from({ length: 5 }, (_, i) => (
                  <li key={i} className="px-6 py-3">
                    <Skeleton className="h-9" />
                  </li>
                ))
              : recientes.data?.items.map((p) => (
                  <li key={p.id}>
                    <Link to={`/pedidos/${p.id}/editar`} className="flex items-center gap-4 px-6 py-3 hover:bg-slate-50">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900">{p.cliente}</p>
                        <p className="text-xs text-slate-500">
                          {p.numeroPedido} · {formatDate(p.fecha)}
                        </p>
                      </div>
                      <EstadoBadge estado={p.estado} />
                      <span className="w-28 text-right text-sm font-medium tabular-nums text-slate-900">{formatCurrency(p.total)}</span>
                    </Link>
                  </li>
                ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

function Kpi({ icon, label, value }: { icon: ReactNode; label: string; value?: string }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <div className="flex size-11 items-center justify-center rounded-lg bg-brand-50 text-brand-700">{icon}</div>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        {value === undefined ? (
          <Skeleton className="mt-1 h-7 w-28" />
        ) : (
          <p className="whitespace-nowrap text-xl font-semibold tabular-nums text-slate-900 xl:text-2xl" title={value}>
            {value}
          </p>
        )}
      </div>
    </Card>
  )
}
