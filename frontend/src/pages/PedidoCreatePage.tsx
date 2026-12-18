import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { toApiError, type ApiError } from '../api/errors'
import { PageHeader } from '../components/layout/PageHeader'
import { Card } from '../components/ui/Card'
import { Spinner } from '../components/ui/Feedback'
import { pedidosApi } from '../features/pedidos/api'
import { PedidoForm } from '../features/pedidos/components/PedidoForm'
import { useCrearPedido } from '../features/pedidos/hooks'
import type { PedidoInput } from '../features/pedidos/types'
import { todayIso } from '../lib/format'

export function PedidoCreatePage() {
  const navigate = useNavigate()
  const crear = useCrearPedido()
  const [serverError, setServerError] = useState<ApiError | null>(null)
  const [defaults, setDefaults] = useState<PedidoInput | null>(null)


  useEffect(() => {
    let active = true
    const base: PedidoInput = { numeroPedido: '', cliente: '', fecha: todayIso(), total: Number.NaN, estado: 'Registrado' }
    pedidosApi
      .siguienteNumero()
      .then((numeroPedido) => active && setDefaults({ ...base, numeroPedido }))
      .catch(() => active && setDefaults(base))
    return () => {
      active = false
    }
  }, [])

  const onSubmit = (values: PedidoInput) => {
    setServerError(null)
    crear.mutate(values, {
      onSuccess: (pedido) => {
        toast.success(`Pedido ${pedido.numeroPedido} creado correctamente.`)
        navigate('/pedidos')
      },
      onError: (e) => {
        const err = toApiError(e)
        setServerError(err)
        if (err.status !== 400 && err.status !== 409) toast.error(err.message)
      },
    })
  }

  return (
    <>
      <PageHeader title="Nuevo pedido" description="Complete los datos para registrar un pedido." />
      <Card className="max-w-3xl p-6">
        {defaults ? (
          <PedidoForm
            mode="create"
            defaultValues={defaults}
            submitting={crear.isPending}
            serverError={serverError}
            onSubmit={onSubmit}
            onCancel={() => navigate('/pedidos')}
            onGenerarNumero={pedidosApi.siguienteNumero}
          />
        ) : (
          <Spinner />
        )}
      </Card>
    </>
  )
}
