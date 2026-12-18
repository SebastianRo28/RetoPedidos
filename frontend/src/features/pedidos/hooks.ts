import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { pedidosApi } from './api'
import type { PedidoInput, PedidoQuery } from './types'

export const pedidoKeys = {
  all: ['pedidos'] as const,
  list: (q: PedidoQuery) => [...pedidoKeys.all, 'list', q] as const,
  detail: (id: number) => [...pedidoKeys.all, 'detail', id] as const,
  resumen: () => [...pedidoKeys.all, 'resumen'] as const,
  eliminados: () => [...pedidoKeys.all, 'eliminados'] as const,
}

export const usePedidos = (q: PedidoQuery) =>
  useQuery({
    queryKey: pedidoKeys.list(q),
    queryFn: ({ signal }) => pedidosApi.listar(q, signal),
    placeholderData: keepPreviousData,
  })

export const usePedido = (id: number) =>
  useQuery({
    queryKey: pedidoKeys.detail(id),
    queryFn: ({ signal }) => pedidosApi.obtener(id, signal),
    enabled: Number.isInteger(id) && id > 0,
  })

export const useResumen = () =>
  useQuery({ queryKey: pedidoKeys.resumen(), queryFn: ({ signal }) => pedidosApi.resumen(signal) })

export const useEliminados = () =>
  useQuery({ queryKey: pedidoKeys.eliminados(), queryFn: ({ signal }) => pedidosApi.eliminados(signal) })


function useInvalidatePedidos() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: pedidoKeys.all })
}

export function useCrearPedido() {
  const invalidate = useInvalidatePedidos()
  return useMutation({ mutationFn: (input: PedidoInput) => pedidosApi.crear(input), onSuccess: invalidate })
}

export function useActualizarPedido(id: number) {
  const invalidate = useInvalidatePedidos()
  return useMutation({ mutationFn: (input: PedidoInput) => pedidosApi.actualizar(id, input), onSuccess: invalidate })
}

export function useEliminarPedido() {
  const invalidate = useInvalidatePedidos()
  return useMutation({ mutationFn: (id: number) => pedidosApi.eliminar(id), onSuccess: invalidate })
}

export function useRestaurarPedido() {
  const invalidate = useInvalidatePedidos()
  return useMutation({ mutationFn: (id: number) => pedidosApi.restaurar(id), onSuccess: invalidate })
}
