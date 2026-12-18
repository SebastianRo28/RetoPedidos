import { http } from '../../api/client'
import type { PagedResult, Pedido, PedidoEliminado, PedidoInput, PedidoQuery, ResumenPedidos } from './types'

const BASE = '/api/pedidos'

function toParams(q: PedidoQuery) {
  const params: Record<string, string | number> = { page: q.page, pageSize: q.pageSize, sortBy: q.sortBy, sortDir: q.sortDir }
  if (q.search?.trim()) params.search = q.search.trim()
  if (q.estado) params.estado = q.estado
  if (q.fechaDesde) params.fechaDesde = q.fechaDesde
  if (q.fechaHasta) params.fechaHasta = q.fechaHasta
  return params
}

export const pedidosApi = {
  listar: (q: PedidoQuery, signal?: AbortSignal) =>
    http.get<PagedResult<Pedido>>(BASE, { params: toParams(q), signal }).then((r) => r.data),
  obtener: (id: number, signal?: AbortSignal) => http.get<Pedido>(`${BASE}/${id}`, { signal }).then((r) => r.data),
  crear: (input: PedidoInput) => http.post<Pedido>(BASE, input).then((r) => r.data),
  actualizar: (id: number, input: PedidoInput) => http.put<Pedido>(`${BASE}/${id}`, input).then((r) => r.data),
  eliminar: (id: number) => http.delete<void>(`${BASE}/${id}`).then(() => undefined),
  resumen: (signal?: AbortSignal) => http.get<ResumenPedidos>(`${BASE}/resumen`, { signal }).then((r) => r.data),
  siguienteNumero: () => http.get<{ numeroPedido: string }>(`${BASE}/siguiente-numero`).then((r) => r.data.numeroPedido),
  eliminados: (signal?: AbortSignal) => http.get<PedidoEliminado[]>(`${BASE}/eliminados`, { signal }).then((r) => r.data),
  restaurar: (id: number) => http.patch<Pedido>(`${BASE}/${id}/restaurar`).then((r) => r.data),
}
