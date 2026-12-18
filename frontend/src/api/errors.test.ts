import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'
import { toApiError } from './errors'

function axiosError(status: number, data: unknown, headers: Record<string, string> = {}) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('error', 'ERR', config, null, {
    status, statusText: '', data, headers, config,
  })
}

describe('toApiError', () => {
  it('mapea errores de validación ProblemDetails a errores por campo', () => {
    const err = toApiError(axiosError(400, {
      title: 'Error de validación',
      detail: 'Se produjeron errores',
      errors: { Total: ['El total del pedido debe ser mayor a 0.'] },
    }))
    expect(err.status).toBe(400)
    expect(err.fieldErrors).toEqual({ total: 'El total del pedido debe ser mayor a 0.' })
  })

  it('incluye Retry-After en respuestas 429', () => {
    const err = toApiError(axiosError(429, { detail: 'Demasiadas' }, { 'retry-after': '30' }))
    expect(err.retryAfter).toBe(30)
  })

  it('reconoce errores de red (sin respuesta)', () => {
    const err = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'))
    expect(err.status).toBe(0)
    expect(err.message).toMatch(/No se pudo conectar/)
  })
})
