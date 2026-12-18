import { describe, expect, it } from 'vitest'
import { authStorage, getTokenExpiration } from './authStorage'

const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
const fakeJwt = (exp: number) => `${b64({ alg: 'HS256' })}.${b64({ sub: '1', exp })}.firma`
const usuario = { id: 1, email: 'a@b.com', nombreCompleto: 'A', rol: 'User' as const }

describe('authStorage', () => {
  it('obtiene la expiración desde el claim exp del JWT', () => {
    expect(getTokenExpiration(fakeJwt(1_800_000_000))).toBe(1_800_000_000_000)
  })

  it('persiste y recupera una sesión vigente', () => {
    const session = { token: 't', expiresAt: Date.now() + 60_000, usuario }
    authStorage.set(session)
    expect(authStorage.get()).toEqual(session)
  })

  it('descarta sesiones expiradas', () => {
    authStorage.set({ token: 't', expiresAt: Date.now() - 1, usuario })
    expect(authStorage.get()).toBeNull()
    expect(localStorage.getItem('pedidos.session')).toBeNull()
  })

  it('descarta datos corruptos', () => {
    localStorage.setItem('pedidos.session', '{no-json')
    expect(authStorage.get()).toBeNull()
  })
})
