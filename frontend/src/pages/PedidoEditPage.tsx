import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { toApiError, type ApiError } from '../api/errors'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ErrorState, Spinner } from '../components/ui/Feedback'
import { PedidoForm } from '../features/pedidos/components/PedidoForm'
import { useActualizarPedido, usePedido } from '../features/pedidos/hooks'
import type { PedidoInput } from '../features/pedidos/types'
import { formatDateTime } from '../lib/format'

export function PedidoEditPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const { data: pedido, isPending, isError, error, refetch } = usePedido(id)
  const actualizar = useActualizarPedido(id)
  const [serverError, setServerError] = useState<ApiError | null>(null)

  const onSubmit = (values: PedidoInput) => {
    setServerError(null)
    actualizar.mutate(values, {
      onSuccess: (p) => {
        toast.success(`Pedido ${p.numeroPedido} actualizado.`)
        navigate('/pedidos')
      },
      onError: (e) => {
        const err = toApiError(e)
        setServerError(err)
        if (err.status !== 400 && err.status !== 409) toast.error(err.message)
      },
    })
  }

  const back = (
    <Link to="/pedidos">
      <Button variant="secondary" icon={<ArrowLeft className="size-4" />}>
        Volver
      </Button>
    </Link>
  )

  const invalidId = !Number.isInteger(id) || id <= 0
  if (invalidId || (isError && toApiError(error).status === 404)) {
    return (
      <>
        <PageHeader title="Editar pedido" actions={back} />
        <Card>
          <ErrorState message="El pedido no existe o fue eliminado." />
        </Card>
      </>
    )
  }

  const auditoria = pedido
    ? `Creado por ${pedido.creadoPor ?? '—'} el ${formatDateTime(pedido.fechaCreacion)}` +
      (pedido.modificadoPor ? ` · Última modificación: ${pedido.modificadoPor}, ${formatDateTime(pedido.fechaModificacion)}` : '')
    : undefined

  return (
    <>
      <PageHeader title={pedido ? `Editar pedido ${pedido.numeroPedido}` : 'Editar pedido'} description={auditoria} actions={back} />
      <Card className="max-w-3xl p-6">
        {isPending ? (
          <Spinner />
        ) : isError ? (
          <ErrorState message={toApiError(error).message} onRetry={() => refetch()} />
        ) : (
          <PedidoForm
            key={pedido.id}
            mode="edit"
            defaultValues={{
              numeroPedido: pedido.numeroPedido,
              cliente: pedido.cliente,
              fecha: pedido.fecha,
              total: pedido.total,
              estado: pedido.estado,
            }}
            submitting={actualizar.isPending}
            serverError={serverError}
            onSubmit={onSubmit}
            onCancel={() => navigate('/pedidos')}
          />
        )}
      </Card>
    </>
  )
}
