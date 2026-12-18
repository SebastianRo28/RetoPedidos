import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Hash, RefreshCw, User } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Input, Select } from '../../../components/ui/Field'
import type { ApiError } from '../../../api/errors'
import { ESTADO_META } from '../estados'
import { ESTADOS, type PedidoInput } from '../types'

const TOTAL_MAX = 99_999_999.99

interface PedidoFormProps {
  mode: 'create' | 'edit'
  defaultValues: PedidoInput
  submitting: boolean
  serverError?: ApiError | null
  onSubmit: (values: PedidoInput) => void
  onCancel: () => void
  onGenerarNumero?: () => Promise<string>
}


export function PedidoForm({ mode, defaultValues, submitting, serverError, onSubmit, onCancel, onGenerarNumero }: PedidoFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = useForm<PedidoInput>({ defaultValues, mode: 'onTouched' })


  useEffect(() => {
    if (!serverError) return
    for (const [field, message] of Object.entries(serverError.fieldErrors)) {
      if (field in defaultValues) setError(field as keyof PedidoInput, { type: 'server', message })
    }
    if (serverError.status === 409) setError('numeroPedido', { type: 'server', message: serverError.message })
  }, [serverError, setError, defaultValues])

  const generar = async () => {
    if (!onGenerarNumero) return
    const numero = await onGenerarNumero()
    setValue('numeroPedido', numero, { shouldDirty: true, shouldValidate: true })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Número de pedido"
          required
          placeholder="PED-001"
          autoComplete="off"
          leading={<Hash className="size-4" />}
          className="uppercase"
          error={errors.numeroPedido?.message}
          hint="Único. Solo letras, números y guiones."
          trailing={onGenerarNumero && (
            <button
              type="button"
              onClick={generar}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-700"
              title="Generar siguiente número disponible"
              aria-label="Generar siguiente número disponible"
            >
              <RefreshCw className="size-4" />
            </button>
          )}
          {...register('numeroPedido', {
            required: 'El número de pedido es obligatorio.',
            maxLength: { value: 50, message: 'Máximo 50 caracteres.' },
            pattern: { value: /^[A-Za-z0-9-]+$/, message: 'Solo se permiten letras, números y guiones.' },
            setValueAs: (v: string) => v.trim().toUpperCase(),
          })}
        />

        <Input
          label="Cliente"
          required
          placeholder="Nombre o razón social"
          autoComplete="off"
          leading={<User className="size-4" />}
          error={errors.cliente?.message}
          {...register('cliente', {
            required: 'El cliente es obligatorio.',
            maxLength: { value: 150, message: 'Máximo 150 caracteres.' },
            validate: (v) => v.trim().length > 0 || 'El cliente es obligatorio.',
            setValueAs: (v: string) => v.trimStart(),
          })}
        />

        <Input
          type="date"
          label="Fecha"
          required
          error={errors.fecha?.message}
          {...register('fecha', {
            required: 'La fecha es obligatoria.',
            validate: (v) => v >= '2000-01-01' || 'La fecha no es válida.',
          })}
        />

        <Input
          type="number"
          label="Total (S/)"
          required
          step="0.01"
          min="0.01"
          inputMode="decimal"
          placeholder="0.00"
          error={errors.total?.message}
          {...register('total', {
            valueAsNumber: true,
            validate: {
              requerido: (v) => !Number.isNaN(v) || 'El total es obligatorio.',
              positivo: (v) => v > 0 || 'El total debe ser mayor a 0.',
              maximo: (v) => v <= TOTAL_MAX || 'El total excede el máximo permitido.',
              decimales: (v) => Number.isInteger(Math.round(v * 100 * 1e6) / 1e6) || 'Máximo 2 decimales.',
            },
          })}
        />

        <Select label="Estado" required error={errors.estado?.message} {...register('estado', { required: 'El estado es obligatorio.' })}>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>{ESTADO_META[e].label}</option>
          ))}
        </Select>
      </div>

      {serverError && serverError.status !== 400 && serverError.status !== 409 && (
        <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {serverError.message}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>Cancelar</Button>
        <Button type="submit" loading={submitting} disabled={submitting || (mode === 'edit' && !isDirty)}>
          {mode === 'create' ? 'Crear pedido' : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  )
}
