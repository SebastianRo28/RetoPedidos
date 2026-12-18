import { cn } from '../../../lib/cn'
import { ESTADO_META } from '../estados'
import type { EstadoPedido } from '../types'

export function EstadoBadge({ estado }: { estado: EstadoPedido }) {
  const meta = ESTADO_META[estado] ?? { label: estado, badge: 'bg-slate-50 text-slate-700 ring-slate-600/20' }
  return (
    <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap', meta.badge)}>
      {meta.label}
    </span>
  )
}
