import { Trash2 } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { formatCurrency } from '../../../lib/format'

interface Props {
  pedido: { id: number; numeroPedido: string; cliente: string; total: number } | null
  loading: boolean
  onConfirm: () => void
  onClose: () => void
}

export function DeletePedidoDialog({ pedido, loading, onConfirm, onClose }: Props) {
  return (
    <Modal
      open={!!pedido}
      onClose={loading ? () => {} : onClose}
      title="Eliminar pedido"
      icon={
        <div className="flex size-10 items-center justify-center rounded-full bg-red-100 text-red-600">
          <Trash2 className="size-5" aria-hidden />
        </div>
      }
      description={
        pedido && (
          <>
            ¿Desea eliminar el pedido <strong className="text-slate-900">{pedido.numeroPedido}</strong> de{' '}
            <strong className="text-slate-900">{pedido.cliente}</strong> por {formatCurrency(pedido.total)}?
            <span className="mt-2 block text-xs text-slate-500">
              Es una eliminación lógica: un administrador puede restaurarlo desde el panel de Administración.
            </span>
          </>
        )
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>Eliminar</Button>
        </>
      }
    />
  )
}
