import { describe, expect, it } from 'vitest'
import { formatCountdown, formatCurrency, formatDate } from './format'

describe('format', () => {
  it('formatea fechas ISO sin desfase de zona horaria', () => {
    expect(formatDate('2025-01-10')).toBe('10/01/2025')
    expect(formatDate('2025-01-10T00:00:00')).toBe('10/01/2025')
  })

  it('formatea montos en soles con 2 decimales', () => {
    expect(formatCurrency(250.75)).toMatch(/S\/\s?250\.75/)
  })

  it('formatea la cuenta regresiva en mm:ss y no baja de cero', () => {
    expect(formatCountdown(125_000)).toBe('02:05')
    expect(formatCountdown(-1)).toBe('00:00')
  })
})
