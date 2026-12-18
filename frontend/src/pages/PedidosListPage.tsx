import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowUpDown, FilterX, PackagePlus, PackageSearch, Pencil, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { toApiError } from '../api/errors'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input, Select } from '../components/ui/Field'
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback'
import { DeletePedidoDialog } from '../features/pedidos/components/DeletePedidoDialog'
import { EstadoBadge } from '../features/pedidos/components/EstadoBadge'
import { Pagination } from '../features/pedidos/components/Pagination'
import { ESTADO_META } from '../features/pedidos/estados'
import { useEliminarPedido, usePedidos } from '../features/pedidos/hooks'
import { ESTADOS, type EstadoPedido, type Pedido, type PedidoQuery, type SortField } from '../features/pedidos/types'
import { cn } from '../lib/cn'
import { formatCurrency, formatDate, formatDateTime } from '../lib/format'
import { useDebounce } from '../lib/useDebounce'

const SORT_FIELDS: SortField[] = ['numeroPedido', 'cliente', 'fecha', 'total', 'estado']
const PAGE_SIZES = [5, 10, 20, 50]


function useQueryFromUrl() {
  const [params, setParams] = useSearchParams()
  const estadoParam = params.get('estado') ?? ''
  const sortParam = params.get('sortBy') as SortField

  const query: PedidoQuery = {
    page: Math.max(1, Number(params.get('page')) || 1),
    pageSize: PAGE_SIZES.includes(Number(params.get('pageSize'))) ? Number(params.get('pageSize')) : 10,
    search: params.get('search') ?? '',
    estado: (ESTADOS as readonly string[]).includes(estadoParam) ? (estadoParam as EstadoPedido) : '',
    fechaDesde: params.get('fechaDesde') ?? '',
    fechaHasta: params.get('fechaHasta') ?? '',
    sortBy: SORT_FIELDS.includes(sortParam) ? sortParam : 'fecha',
    sortDir: params.get('sortDir') === 'asc' ? 'asc' : 'desc',
  }

  const update = (changes: Partial<PedidoQuery>) => {

    const next: PedidoQuery = { ...query, page: 1, ...changes }
    const sp = new URLSearchParams()
    for (const [key, value] of Object.entries(next)) {
      if (value !== '' && value !== undefined && value !== null) sp.set(key, String(value))
    }
    setParams(sp, { replace: true })
  }

  return { query, update }
}

export function PedidosListPage() {
  const navigate = useNavigate()
  const { query, update } = useQueryFromUrl()
  const [searchInput, setSearchInput] = useState(query.search ?? '')
  const debouncedSearch = useDebounce(searchInput.trim())
  const [toDelete, setToDelete] = useState<Pedido | null>(null)

  const { data, isPending, isError, error, refetch, isFetching } = usePedidos(query)
  const eliminar = useEliminarPedido()


  useEffect(() => {
    if (debouncedSearch !== (query.search ?? '')) update({ search: debouncedSearch })
  }, [debouncedSearch])

  const hasFilters = !!(query.search || query.estado || query.fechaDesde || query.fechaHasta)

  const toggleSort = (field: SortField) =>
    update({ sortBy: field, sortDir: query.sortBy === field && query.sortDir === 'asc' ? 'desc' : 'asc', page: query.page })

  const confirmDelete = () => {
    if (!toDelete) return
    eliminar.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success(`Pedido ${toDelete.numeroPedido} eliminado.`)
        setToDelete(null)

        if (data && data.items.length === 1 && query.page > 1) update({ page: query.page - 1 })
      },
      onError: (e) => toast.error(toApiError(e).message),
    })
  }

  const clearFilters = () => {
    setSearchInput('')
    update({ search: '', estado: '', fechaDesde: '', fechaHasta: '' })
  }

  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Consulte, filtre y gestione los pedidos registrados."
        actions={
          <Link to="/pedidos/nuevo">
            <Button icon={<PackagePlus className="size-4" />}>Nuevo pedido</Button>
          </Link>
        }
      />

      <Card>
        <div className="flex flex-wrap items-end gap-3 border-b border-slate-200 p-4">
          <div className="min-w-56 flex-1">
            <Input
              aria-label="Buscar pedidos"
              placeholder="Buscar por número o cliente..."
              leading={<Search className="size-4" />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-44">
            <Select aria-label="Filtrar por estado" value={query.estado} onChange={(e) => update({ estado: e.target.value as EstadoPedido | '' })}>
              <option value="">Todos los estados</option>
              {ESTADOS.map((e) => (
                <option key={e} value={e}>
                  {ESTADO_META[e].label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="min-w-0 flex-1 sm:w-38">
              <Input
                type="date"
                aria-label="Fecha desde"
                title="Fecha desde"
                value={query.fechaDesde}
                max={query.fechaHasta || undefined}
                onChange={(e) => update({ fechaDesde: e.target.value })}
              />
            </div>
            <span className="text-sm text-slate-400" aria-hidden>
              –
            </span>
            <div className="min-w-0 flex-1 sm:w-38">
              <Input
                type="date"
                aria-label="Fecha hasta"
                title="Fecha hasta"
                value={query.fechaHasta}
                min={query.fechaDesde || undefined}
                onChange={(e) => update({ fechaHasta: e.target.value })}
              />
            </div>
          </div>
          <div className="w-full md:hidden">
            <Select
              aria-label="Ordenar por"
              value={`${query.sortBy}:${query.sortDir}`}
              onChange={(e) => {
                const [sortBy, sortDir] = e.target.value.split(':') as [SortField, 'asc' | 'desc']
                update({ sortBy, sortDir })
              }}
            >
              <option value="fecha:desc">Más recientes primero</option>
              <option value="fecha:asc">Más antiguos primero</option>
              <option value="total:desc">Mayor total</option>
              <option value="total:asc">Menor total</option>
              <option value="cliente:asc">Cliente (A–Z)</option>
              <option value="numeroPedido:asc">N° de pedido</option>
            </Select>
          </div>
          {hasFilters && (
            <Button variant="ghost" onClick={clearFilters} icon={<FilterX className="size-4" />}>
              Limpiar
            </Button>
          )}
        </div>

        {isError ? (
          <ErrorState message={toApiError(error).message} onRetry={() => refetch()} />
        ) : !isPending && data?.items.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="size-6" />}
            title={hasFilters ? 'Sin resultados' : 'Aún no hay pedidos'}
            description={hasFilters ? 'Ningún pedido coincide con los filtros aplicados.' : 'Registre su primer pedido para comenzar.'}
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              ) : (
                <Link to="/pedidos/nuevo">
                  <Button icon={<PackagePlus className="size-4" />}>Nuevo pedido</Button>
                </Link>
              )
            }
          />
        ) : (
          <div className={cn('transition-opacity', isFetching && !isPending && 'opacity-60')}>
            {/* Móvil: tarjetas */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {isPending || !data
                ? Array.from({ length: 5 }, (_, i) => (
                    <li key={i} className="px-4 py-3">
                      <Skeleton className="h-14" />
                    </li>
                  ))
                : data.items.map((p) => (
                    <li key={p.id} className="flex items-start gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-900">{p.numeroPedido}</span>
                          <EstadoBadge estado={p.estado} />
                        </div>
                        <p className="mt-0.5 truncate text-sm text-slate-700">{p.cliente}</p>
                        <p className="text-xs tabular-nums text-slate-500">{formatDate(p.fecha)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-900">{formatCurrency(p.total)}</p>
                        <RowActions pedido={p} onEdit={() => navigate(`/pedidos/${p.id}/editar`)} onDelete={() => setToDelete(p)} />
                      </div>
                    </li>
                  ))}
            </ul>

            {/* Escritorio: tabla ordenable */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <SortHeader field="numeroPedido" label="N° Pedido" query={query} onSort={toggleSort} />
                    <SortHeader field="cliente" label="Cliente" query={query} onSort={toggleSort} />
                    <SortHeader field="fecha" label="Fecha" query={query} onSort={toggleSort} />
                    <SortHeader field="total" label="Total" query={query} onSort={toggleSort} align="right" />
                    <SortHeader field="estado" label="Estado" query={query} onSort={toggleSort} />
                    <th scope="col" className="px-3 py-3 text-right font-medium text-slate-600">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {isPending || !data
                    ? Array.from({ length: Math.min(query.pageSize, 10) }, (_, i) => (
                        <tr key={i}>
                          {Array.from({ length: 6 }, (__, j) => (
                            <td key={j} className="px-3 py-3.5">
                              <Skeleton className="h-5" />
                            </td>
                          ))}
                        </tr>
                      ))
                    : data.items.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/80">
                          <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-900">{p.numeroPedido}</td>
                          <td className="max-w-xs truncate px-3 py-3 text-slate-700" title={p.cliente}>
                            {p.cliente}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-600">{formatDate(p.fecha)}</td>
                          <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-slate-900">{formatCurrency(p.total)}</td>
                          <td className="px-3 py-3">
                            <EstadoBadge estado={p.estado} />
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-right">
                            <RowActions pedido={p} showLabels onEdit={() => navigate(`/pedidos/${p.id}/editar`)} onDelete={() => setToDelete(p)} />
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {data && data.totalCount > 0 && (
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            totalCount={data.totalCount}
            totalPages={data.totalPages}
            onPageChange={(page) => update({ page })}
            onPageSizeChange={(pageSize) => update({ pageSize })}
          />
        )}
      </Card>

      <DeletePedidoDialog pedido={toDelete} loading={eliminar.isPending} onConfirm={confirmDelete} onClose={() => setToDelete(null)} />
    </>
  )
}

interface SortHeaderProps {
  field: SortField
  label: string
  query: PedidoQuery
  onSort: (f: SortField) => void
  align?: 'left' | 'right'
}

function SortHeader({ field, label, query, onSort, align = 'left' }: SortHeaderProps) {
  const active = query.sortBy === field
  const Icon = !active ? ArrowUpDown : query.sortDir === 'asc' ? ArrowUp : ArrowDown
  return (
    <th
      scope="col"
      aria-sort={active ? (query.sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn('px-3 py-3 font-medium text-slate-600', align === 'right' ? 'text-right' : 'text-left')}
    >
      <button
        onClick={() => onSort(field)}
        className={cn('inline-flex items-center gap-1 whitespace-nowrap hover:text-slate-900', active && 'text-slate-900', align === 'right' && 'flex-row-reverse')}
      >
        {label}
        <Icon className={cn('size-3.5', !active && 'opacity-40')} aria-hidden />
      </button>
    </th>
  )
}

interface RowActionsProps {
  pedido: Pedido
  showLabels?: boolean
  onEdit: () => void
  onDelete: () => void
}

function RowActions({ pedido: p, showLabels, onEdit, onDelete }: RowActionsProps) {
  const auditoria = p.modificadoPor
    ? `Modificado por ${p.modificadoPor} el ${formatDateTime(p.fechaModificacion)}`
    : `Creado por ${p.creadoPor ?? '—'} el ${formatDateTime(p.fechaCreacion)}`
  return (
    <div className="mt-1 flex justify-end gap-1 md:mt-0" title={auditoria}>
      <Button variant="ghost" size="sm" onClick={onEdit} aria-label={`Editar pedido ${p.numeroPedido}`} icon={<Pencil className="size-4" />}>
        {showLabels && <span className="hidden xl:inline">Editar</span>}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-red-600 hover:bg-red-50 hover:text-red-700"
        onClick={onDelete}
        aria-label={`Eliminar pedido ${p.numeroPedido}`}
        icon={<Trash2 className="size-4" />}
      >
        {showLabels && <span className="hidden xl:inline">Eliminar</span>}
      </Button>
    </div>
  )
}
