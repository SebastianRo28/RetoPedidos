import { ArchiveRestore, Inbox } from 'lucide-react'
import { toast } from 'sonner'
import { toApiError } from '../api/errors'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState, ErrorState, Spinner } from '../components/ui/Feedback'
import { EstadoBadge } from '../features/pedidos/components/EstadoBadge'
import { useEliminados, useRestaurarPedido } from '../features/pedidos/hooks'
import { formatCurrency, formatDate, formatDateTime } from '../lib/format'

export function AdminPage() {
  const { data, isPending, isError, error, refetch } = useEliminados()
  const restaurar = useRestaurarPedido()

  const onRestore = (id: number, numero: string) =>
    restaurar.mutate(id, {
      onSuccess: () => toast.success(`Pedido ${numero} restaurado.`),
      onError: (e) => toast.error(toApiError(e).message),
    })

  return (
    <>
      <PageHeader
        title="Administración"
        description="Pedidos eliminados lógicamente. Puede restaurarlos para que vuelvan a estar activos."
      />
      <Card>
        {isPending ? (
          <Spinner />
        ) : isError ? (
          <ErrorState message={toApiError(error).message} onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState icon={<Inbox className="size-6" />} title="No hay pedidos eliminados" description="Cuando se elimine un pedido aparecerá aquí." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="whitespace-nowrap bg-slate-50 text-left text-slate-600">
                <tr>
                  <th scope="col" className="px-3 py-3 font-medium">N° Pedido</th>
                  <th scope="col" className="px-3 py-3 font-medium">Cliente</th>
                  <th scope="col" className="px-3 py-3 font-medium">Fecha</th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">Total</th>
                  <th scope="col" className="px-3 py-3 font-medium">Estado</th>
                  <th scope="col" className="px-3 py-3 font-medium">Eliminado</th>
                  <th scope="col" className="px-3 py-3">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((p) => (
                  <tr key={p.id}>
                    <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-900">{p.numeroPedido}</td>
                    <td className="min-w-40 px-3 py-3 text-slate-700">{p.cliente}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">{formatDate(p.fecha)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{formatCurrency(p.total)}</td>
                    <td className="px-3 py-3">
                      <EstadoBadge estado={p.estado} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                      <span className="block">{formatDateTime(p.fechaEliminacion)}</span>
                      <span className="text-xs text-slate-400">{p.eliminadoPor}</span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<ArchiveRestore className="size-4" />}
                        loading={restaurar.isPending && restaurar.variables === p.id}
                        onClick={() => onRestore(p.id, p.numeroPedido)}
                        aria-label={`Restaurar pedido ${p.numeroPedido}`}
                        title="Restaurar pedido"
                      >
                        <span className="hidden xl:inline">Restaurar</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
