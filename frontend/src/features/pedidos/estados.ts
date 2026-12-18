import type { EstadoPedido } from './types'


export const ESTADO_META: Record<EstadoPedido, { label: string; badge: string; bar: string }> = {
  Registrado: { label: 'Registrado', badge: 'bg-sky-50 text-sky-700 ring-sky-600/20', bar: 'bg-sky-500' },
  EnProceso: { label: 'En proceso', badge: 'bg-amber-50 text-amber-800 ring-amber-600/20', bar: 'bg-amber-500' },
  Enviado: { label: 'Enviado', badge: 'bg-violet-50 text-violet-700 ring-violet-600/20', bar: 'bg-violet-500' },
  Entregado: { label: 'Entregado', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', bar: 'bg-emerald-500' },
  Cancelado: { label: 'Cancelado', badge: 'bg-rose-50 text-rose-700 ring-rose-600/20', bar: 'bg-rose-500' },
}
