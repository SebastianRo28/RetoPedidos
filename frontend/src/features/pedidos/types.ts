export const ESTADOS = ['Registrado', 'EnProceso', 'Enviado', 'Entregado', 'Cancelado'] as const
export type EstadoPedido = (typeof ESTADOS)[number]

export interface Pedido {
  id: number
  numeroPedido: string
  cliente: string
  fecha: string
  total: number
  estado: EstadoPedido
  fechaCreacion: string
  creadoPor: string | null
  fechaModificacion: string | null
  modificadoPor: string | null
}

export interface PedidoEliminado {
  id: number
  numeroPedido: string
  cliente: string
  fecha: string
  total: number
  estado: EstadoPedido
  fechaEliminacion: string | null
  eliminadoPor: string | null
}

export interface PedidoInput {
  numeroPedido: string
  cliente: string
  fecha: string
  total: number
  estado: EstadoPedido
}

export type SortField = 'numeroPedido' | 'cliente' | 'fecha' | 'total' | 'estado'
export type SortDir = 'asc' | 'desc'

export interface PedidoQuery {
  page: number
  pageSize: number
  search?: string
  estado?: EstadoPedido | ''
  fechaDesde?: string
  fechaHasta?: string
  sortBy: SortField
  sortDir: SortDir
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface ResumenPedidos {
  totalPedidos: number
  montoTotal: number
  ticketPromedio: number
  porEstado: { estado: EstadoPedido; cantidad: number; monto: number }[]
}
